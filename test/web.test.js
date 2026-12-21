// The hosted page (web/page.js): it renders in both languages, its inline
// scripts parse, and its words follow the house rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPage } from '../web/page.js';

const LANGS = ['en', 'it'];
const inlineScripts = (html) => [...html.matchAll(/<script(?![^>]*ld\+json)(?![^>]*src=)(?![^>]*gs-analytics)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);

test('both languages render, with the language set and the protocols named', () => {
  for (const lang of LANGS) {
    const html = renderPage(lang);
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
    assert.match(desc, /Universal Commerce Protocol/);
    assert.match(desc, /Agentic Commerce Protocol/);
  }
});

test('the inline scripts parse and carry the config', () => {
  for (const lang of LANGS) {
    const scripts = inlineScripts(renderPage(lang));
    assert.equal(scripts.length, 2);
    for (const s of scripts) new Function(s);
    const scope = new Function(`${scripts[0]}; return { CFG };`)();
    assert.equal(scope.CFG.lang, lang);
    assert.equal(Object.keys(scope.CFG.fields).length, 9);
  }
});

test('a shared ?url= is escaped into the input', () => {
  const html = renderPage('en', '"><script>alert(1)</script>');
  assert.ok(!html.includes('"><script>alert(1)'));
  assert.match(html, /value="&quot;&gt;&lt;script&gt;/);
});

test('no em dash anywhere on the page', () => {
  for (const lang of LANGS) assert.ok(!renderPage(lang).includes('\u2014'), lang);
});
