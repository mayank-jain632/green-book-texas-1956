// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ContentNote } from '../src/components/ContentNote.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let host;
let root;

beforeEach(() => {
  localStorage.clear();
  HTMLDialogElement.prototype.showModal = function showModal() { this.open = true; };
  HTMLDialogElement.prototype.close = function close() { this.open = false; this.dispatchEvent(new Event('close')); };
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});

it('shows once across visits, including a shared drive URL, and can be reopened', async () => {
  await act(async () => root.render(<ContentNote />));
  expect(host.querySelector('dialog').open).toBe(true);
  await act(async () => host.querySelector('button').click());
  expect(localStorage.getItem('content-note-seen')).toBe('1');

  await act(async () => root.unmount());
  root = createRoot(host);
  window.history.replaceState(null, '', '#drive=houston-orange&miles=25');
  await act(async () => root.render(<ContentNote />));
  expect(host.querySelector('dialog').open).toBe(false);
  await act(async () => root.render(<ContentNote reopenSignal={1} />));
  expect(host.querySelector('dialog').open).toBe(true);
});
