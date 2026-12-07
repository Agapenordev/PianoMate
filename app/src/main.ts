import { mount } from 'svelte';
import './theme.css';
import App from './App.svelte';
import { connect } from './ipc';

const test = (window as any).__TEST_VIEW;
if (test) {
  // Playwright: no Rust behind the page. Record commands; `ready` answers with the fixture.
  const { mockIPC, mockConvertFileSrc } = await import('@tauri-apps/api/mocks');
  mockIPC((cmd, args: any) => {
    if (cmd === 'act') (window as any).__sent.push(args.cmd);
    if (cmd === 'ready') return JSON.stringify(test);
  }, { shouldMockEvents: true });
  mockConvertFileSrc('linux');
  const { emit } = await import('@tauri-apps/api/event');
  (window as any).__emit = emit;
}
await connect();
mount(App, { target: document.getElementById('app')! });
