import test from 'node:test';
import assert from 'node:assert/strict';
import {readSettings} from '../src/settings.js';

test('blocked and corrupt settings cannot prevent startup or inject invalid values', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let json;
  Object.defineProperty(globalThis, 'localStorage', {configurable: true, value: {
    getItem() { if (json === undefined) throw Error('blocked'); return json; }
  }});
  try {
    assert.equal(readSettings().soft, .7);
    json = '{';
    assert.equal(readSettings().pet, 'ginger');
    json = '{"soft":-1,"radius":"2","bounce":0,"pet":"__proto__","light":true}';
    assert.deepEqual(readSettings(), {soft:.7, radius:.55, bounce:0, pet:'ginger', light:true, mesh:false});
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  }
});
