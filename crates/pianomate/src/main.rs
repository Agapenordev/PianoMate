// No console window behind the app on Windows release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#![allow(dead_code)] // shortcut: only until Task 3 wires Tauri into main

mod audio;
mod ctl;
mod save;
mod view;

fn main() {
    // shortcut: no window until Task 3 wires Tauri; this only checks the content loads.
    match ctl::load_lessons("content/lessons") {
        Ok(lessons) => println!("{} lessons", lessons.len()),
        Err(e) => eprintln!("{e}"),
    }
}
