import { writable } from 'svelte/store';
import { check, type Update } from '@tauri-apps/plugin-updater';
import { relaunch } from '@tauri-apps/plugin-process';
import { getVersion } from '@tauri-apps/api/app';

// Updates come from the newest GitHub release, signed with the project's key (see tauri.conf.json).
export type UpdateState =
  | { kind: 'idle' } | { kind: 'checking' } | { kind: 'latest' }
  | { kind: 'available'; version: string; notes: string }
  | { kind: 'installing'; percent: number } | { kind: 'error'; message: string };

export const update = writable<UpdateState>({ kind: 'idle' });
export const version = writable('');
let found: Update | null = null;

export async function checkForUpdate(quiet = false) {
  if (!quiet) update.set({ kind: 'checking' });
  try {
    version.set(await getVersion());
    found = await check();
    update.set(found ? { kind: 'available', version: found.version, notes: found.body ?? '' } : { kind: quiet ? 'idle' : 'latest' });
  } catch (e) {
    // A quiet check at launch stays quiet when offline.
    update.set(quiet ? { kind: 'idle' } : { kind: 'error', message: String(e) });
  }
}

export async function installUpdate() {
  if (!found) return;
  let total = 0, done = 0;
  update.set({ kind: 'installing', percent: 0 });
  try {
    await found.downloadAndInstall((e) => {
      if (e.event === 'Started') total = e.data.contentLength ?? 0;
      else if (e.event === 'Progress') {
        done += e.data.chunkLength;
        update.set({ kind: 'installing', percent: total ? Math.round((done / total) * 100) : 0 });
      }
    });
    await relaunch();
  } catch (e) {
    update.set({ kind: 'error', message: String(e) });
  }
}
