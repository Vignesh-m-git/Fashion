/**
 * DOM smoke tests for progressive-enhancement modules, run against the GENERATED
 * homepage HTML in jsdom (no real browser). Covers: product picker, view tabs,
 * zoom toggle, enquiry validation, and WhatsApp-missing Instagram fallback.
 * Requires `npm run build` first (reads dist/index.html).
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = resolve(import.meta.dirname, '..');
let dom: JSDOM;

before(() => {
  const html = readFileSync(resolve(ROOT, 'dist/index.html'), 'utf8');
  dom = new JSDOM(html, { url: 'http://localhost/', pretendToBeVisual: true });
  const g = globalThis as unknown as Record<string, unknown>;
  g.window = dom.window;
  g.document = dom.window.document;
  g.HTMLElement = dom.window.HTMLElement;
  g.HTMLDialogElement = dom.window.HTMLElement;
  g.location = dom.window.location;
  g.history = dom.window.history;
  g.Event = dom.window.Event;
  g.FormData = dom.window.FormData;
});

test('explorer: picker switches product, tabs switch view, specs update', async () => {
  const { readConfig } = await import('../src/ui/config');
  const { initExplorer } = await import('../src/ui/explorer');
  const cfg = readConfig();
  assert.ok(cfg.products.length >= 10, 'config carries full catalogue');
  const root = document.querySelector<HTMLElement>('[data-explorer]')!;
  initExplorer(root, cfg);
  const name = () => root.querySelector('[data-ex="name"]')!.textContent;
  assert.equal(name(), 'Royal Magizham Bridal Blouse');

  const pick = root.querySelector<HTMLButtonElement>('[data-pick="malli-aari"]');
  assert.ok(pick, 'picker has Malli Aari');
  pick.click();
  assert.equal(name(), 'Malli Aari Blouse');
  assert.equal(pick.getAttribute('aria-pressed'), 'true');

  const back = root.querySelector<HTMLButtonElement>('[data-view="back"]')!;
  back.click();
  assert.equal(back.getAttribute('aria-selected'), 'true');
  assert.match(root.querySelector<HTMLImageElement>('[data-ex="img"]')!.src, /malli-aari-back(-\d+x\d+\.webp|\.svg)$/);
});

test('explorer: detail view enables zoom; zoom button toggles state', async () => {
  const { readConfig } = await import('../src/ui/config');
  const root = document.querySelector<HTMLElement>('[data-explorer]')!;
  const detail = root.querySelector<HTMLButtonElement>('[data-view="detail"]')!;
  detail.click();
  const zoom = root.querySelector<HTMLButtonElement>('[data-ex="zoom"]')!;
  // Entering the detail view auto-enables inspection zoom (by design).
  assert.equal(zoom.getAttribute('aria-pressed'), 'true');
  zoom.click();
  assert.equal(zoom.getAttribute('aria-pressed'), 'false');
  zoom.click();
  assert.equal(zoom.getAttribute('aria-pressed'), 'true');
  void readConfig;
});

test('enquiry: validation blocks empty submit and shows field errors', async () => {
  const { initEnquiry } = await import('../src/ui/enquiry');
  const { readConfig } = await import('../src/ui/config');
  initEnquiry(readConfig());
  const form = document.querySelector<HTMLFormElement>('#enquiry-form')!;
  let opened = false;
  (window as unknown as { open: unknown }).open = () => { opened = true; return null; };
  form.dispatchEvent(new window.Event('submit', { cancelable: true, bubbles: true }));
  assert.equal(opened, false, 'no WhatsApp/Instagram action on invalid input');
  assert.match(document.querySelector('[data-field="name"] .field__err')!.textContent!, /name/i);
  assert.match(document.querySelector('[data-field="design"] .field__err')!.textContent!, /design/i);
});

test('enquiry: with no WhatsApp number configured, copy wording never claims an order', () => {
  const html = readFileSync(resolve(ROOT, 'dist/index.html'), 'utf8');
  assert.match(html, /enquiry only/i);
  assert.doesNotMatch(html, /order (has been )?(placed|confirmed)/i);
  assert.match(html, /Instagram/);
});
