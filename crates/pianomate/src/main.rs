// No console window behind the app on Windows release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod audio;
mod ctl;
mod save;
mod view;

use std::{
    error::Error,
    fs,
    path::{Path, PathBuf},
    sync::{
        Arc, Mutex,
        atomic::Ordering,
        mpsc::{self, Receiver, RecvTimeoutError, Sender},
    },
    thread,
    time::Duration,
};

use audio::{Audio, Midi};
use ctl::{CONTENT, Cmd, Ctl, Event};
use pianomate_core::curriculum::Curriculum;
use tauri::{AppHandle, Emitter, Manager, RunEvent, State};

/// The last view sent to the page, as JSON, for a page that loads after it was sent.
struct Shown(Arc<Mutex<Option<String>>>);

/// Every button, key and menu item in the page arrives here.
#[tauri::command]
fn act(cmd: Cmd, events: State<Sender<Event>>) {
    let _ = events.send(Event::Cmd(cmd));
}

#[tauri::command]
fn ready(shown: State<Shown>) -> Option<String> {
    shown.0.lock().unwrap().clone()
}

fn main() -> Result<(), Box<dyn Error>> {
    // WebKitGTK's DMA-BUF renderer makes clicks, hover and scrolling lag on hybrid-GPU Wayland laptops.
    // Set before any thread starts; an explicit value in the environment still wins.
    #[cfg(target_os = "linux")]
    if std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none() {
        // SAFETY: first statement of main, no other threads exist yet.
        unsafe { std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1") };
    }
    // Where content/ and assets/ live: the working directory (`cargo run`), beside the executable (Windows
    // install, zip), ../lib/PianoMate (Linux AppImage), or the repository (`cargo tauri dev`).
    // Never change directory: an AppImage's WebKit finds its helper processes relative to it.
    let exe_dir = std::env::current_exe().ok().and_then(|e| e.parent().map(Path::to_path_buf)).unwrap_or_default();
    let root = [PathBuf::from("."), exe_dir.clone(), exe_dir.join("../lib/PianoMate"), PathBuf::from(concat!(env!("CARGO_MANIFEST_DIR"), "/../.."))]
        .into_iter()
        .find(|dir| dir.join(CONTENT).exists())
        .and_then(|dir| fs::canonicalize(dir).ok())
        .ok_or("the content folder is missing")?;
    let content = root.join(CONTENT);
    let sf_path = std::env::args().nth(1).unwrap_or_else(|| root.join("assets/piano.sf2").display().to_string());
    let lessons = ctl::load_lessons(&content.join("lessons").display().to_string())?;
    let ids: Vec<&str> = lessons.iter().map(|l| l.id.as_str()).collect();
    let curriculum_path = content.join("curriculum.ron").display().to_string();
    let curriculum = fs::read_to_string(&curriculum_path)
        .map_err(|e| e.to_string())
        .and_then(|text| Curriculum::parse(&text, &ids))
        .map_err(|e| format!("{curriculum_path}: {e}"))?;
    // No SoundFont or no output device: open anyway, silent, and say why in Setup.
    let audio = Audio::start(&sf_path).unwrap_or_else(|e| Audio::silent(&format!("No sound: {e}")));
    let sound = audio.sender();

    let save_path: PathBuf = directories::ProjectDirs::from("", "", "PianoMate")
        .ok_or("no home directory to keep progress in")?
        .data_dir()
        .join("progress.ron");
    let save = fs::read_to_string(&save_path).map(|text| save::parse(&text)).unwrap_or_default();

    let (events, inbox) = mpsc::channel();
    let ctl = Ctl::new(lessons, curriculum, save, save_path, content.join("images"), audio, events.clone());
    let echo = ctl.echo();
    let shown = Arc::new(Mutex::new(None));

    let app = tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .manage(events.clone())
        .manage(Shown(shown.clone()))
        .invoke_handler(tauri::generate_handler![act, ready])
        .setup(move |app| {
            let handle = app.handle().clone();
            thread::spawn(move || control(ctl, inbox, handle, shown));
            // MIDI keyboards: connected at start and whenever one is plugged in or out.
            let keys = events.clone();
            thread::spawn(move || {
                let mut midi = Midi::new(
                    // A keyboard with its own speakers should not be doubled by PianoMate's sound.
                    move |msg| {
                        if echo.load(Ordering::Relaxed) {
                            sound(msg);
                        }
                    },
                    move |note, down, at| {
                        let _ = keys.send(Event::Key { note, down, at });
                    },
                );
                let mut first = true;
                loop {
                    if midi.refresh() || first {
                        first = false;
                        if events.send(Event::Devices { names: midi.names() }).is_err() {
                            return;
                        }
                    }
                    thread::sleep(Duration::from_secs(2));
                }
            });
            Ok(())
        })
        .build(tauri::generate_context!())?;
    app.run(|app, event| {
        if let RunEvent::Exit = event {
            // Practice time is saved once a minute; keep the last minute too.
            let (done, saved) = mpsc::channel();
            let _ = app.state::<Sender<Event>>().send(Event::Later(Box::new(move |c| {
                c.save();
                let _ = done.send(());
            })));
            let _ = saved.recv_timeout(Duration::from_secs(1));
        }
    });
    Ok(())
}

/// The controller thread: owns `Ctl`, handles every event in order, and sends the page what changed.
fn control(mut ctl: Ctl, inbox: Receiver<Event>, app: AppHandle, shown: Arc<Mutex<Option<String>>>) {
    let mut live = None;
    loop {
        // A timed run moves the playhead every frame; otherwise just wait for something to happen.
        let wait = Duration::from_millis(if ctl.running() { 16 } else { 1000 });
        let event = match inbox.recv_timeout(wait) {
            Ok(event) => Some(event),
            Err(RecvTimeoutError::Timeout) => None,
            Err(RecvTimeoutError::Disconnected) => return,
        };
        // A bug in one event must not freeze the window: log it and carry on with the next.
        let step = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
            if let Some(event) = event {
                ctl.handle(event);
            }
            if ctl.running() {
                ctl.tick();
            }
        }));
        if step.is_err() {
            eprintln!("an event failed; see the panic message above");
        }
        // shortcut: serializes the whole view after every event to spot changes; diff by field if it shows in profiles.
        let json = serde_json::to_string(ctl.view()).unwrap();
        let mut last = shown.lock().unwrap();
        if last.as_deref() != Some(json.as_str()) {
            let _ = app.emit("view", ctl.view());
            *last = Some(json);
        }
        drop(last);
        if live != Some(ctl.live()) {
            live = Some(ctl.live());
            let _ = app.emit("live", ctl.live());
        }
    }
}
