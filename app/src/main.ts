import { mount } from 'svelte';
import './theme.css';
import App from './App.svelte';
import { connect } from './ipc';

const test = (window as any).__TEST_VIEW;
if (test) {
  // Playwright: no Rust behind the page. Record commands; `ready` answers with the fixture.
  const { mockIPC, mockConvertFileSrc } = await import('@tauri-apps/api/mocks');
  mockIPC((cmd, args: any) => {
    const w = window as any;
    (w.__calls ??= []).push(cmd);
    if (cmd === 'act') w.__sent.push(args.cmd);
    if (cmd === 'ready') return JSON.stringify(test);
    if (cmd === 'plugin:app|version') return '0.1.0';
    // A test can offer an update by setting window.__UPDATE before the page loads.
    if (cmd === 'plugin:updater|check') return w.__UPDATE ?? null;
  }, { shouldMockEvents: true });
  mockConvertFileSrc('linux');
  const { emit } = await import('@tauri-apps/api/event');
  (window as any).__emit = emit;
}
await connect();
mount(App, { target: document.getElementById('app')! });
