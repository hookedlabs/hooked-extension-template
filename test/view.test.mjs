import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pageView, pageAction } from '../server/view.js';

const manifest = JSON.parse(fs.readFileSync(new URL('../extension.json', import.meta.url), 'utf8'));
const memoryStore = (notes = []) => ({ read: () => notes, write: (n) => { notes = n; } });

test('the page is declared as a desktop view', () => {
  assert.deepEqual(manifest.desktop, { view: 'view' });
});

test('an empty page says how to add a note', () => {
  const v = pageView({ notes: [], greeting: 'Hi' });
  assert.equal(v.type, 'column');
  assert.equal(v.children.at(-1).type, 'empty');
});

test('the form adds a note, the button deletes it', () => {
  const store = memoryStore();
  assert.deepEqual(pageAction({ op: 'add', form: { text: 'hello' } }, store), { flash: 'Note added' });
  const [note] = store.read();
  assert.equal(pageView({ notes: store.read(), greeting: '' }).children.at(-1).items[0].title, 'hello');
  pageAction({ op: 'delete', id: note.id }, store);
  assert.deepEqual(store.read(), []);
});

test('an unknown op is an error, not a crash', () => {
  assert.match(pageAction({ op: 'nope' }, memoryStore()).error, /unknown op/);
});
