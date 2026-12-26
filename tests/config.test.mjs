import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(import.meta.dirname, '..');

function loadConfigContext() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/config.js'), 'utf8'), ctx);
  return ctx.window.TypingRage;
}

test('TypingRage CONFIG defines expected defaults and worker URL', () => {
  const tr = loadConfigContext();
  assert.equal(tr.CONFIG.defaultMode, 'time');
  assert.ok(tr.CONFIG.defaultMpServer.startsWith('wss://'));
  assert.ok(Array.isArray(tr.WORD_BANK) && tr.WORD_BANK.length >= 50);
  assert.ok(Array.isArray(tr.QUOTES) && tr.QUOTES.length > 0);
  assert.ok(tr.QUOTES.some((q) => q.len === 'short') && tr.QUOTES.some((q) => q.len === 'medium'));
  assert.ok(tr.CODE_SNIPPETS.js.length > 0 && tr.CODE_SNIPPETS.python.length > 0 && tr.CODE_SNIPPETS.html.length > 0);
});

test('Keyboard rows cover all 3 QWERTY rows without duplicates', () => {
  const tr = loadConfigContext();
  assert.equal(tr.KEYBOARD_ROWS.length, 3);
  const flat = tr.KEYBOARD_ROWS.flat();
  assert.equal(new Set(flat).size, flat.length);
});
