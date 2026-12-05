// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { AboutData } from '../src/components/panel/AboutData.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

it('states every listed limit and lets the content note reopen', async () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  const onContentNote = vi.fn();
  await act(async () => root.render(<AboutData open onContentNote={onContentNote} />));
  const text = host.textContent;
  for (const phrase of [
    'today’s road network, not 1956’s',
    'Address matches use today’s streets',
    'Many locations are approximate',
    'transcribed from scanned pages and cross-checked against OCR',
    'Some OCR errors were corrected by hand; errors may remain',
    'crowdsourced and incomplete',
    'missing from it is not evidence that it was welcoming',
    'entries describe other decades',
    'lodging and restaurants only',
    'Fall 1956',
    'not a guarantee of protection or welcome',
    'nearby is a judgment call',
    'sensitivity table shows',
  ]) expect(text).toContain(phrase);
  await act(async () => host.querySelector('a[href="#content-note"]').click());
  expect(onContentNote).toHaveBeenCalledOnce();
  await act(async () => root.unmount());
  host.remove();
});
