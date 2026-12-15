import test from 'node:test';
import assert from 'node:assert/strict';
import {bindFeedback} from '../src/feedback.js';

test('optional feedback works silently without APIs or permission', () => {
  const sound = {}, haptic = {};
  const unsupported = bindFeedback({navigator: {}}, sound, haptic);
  assert.ok(sound.disabled && haptic.disabled);
  unsupported();
  let audio = 0, vibration = 0;
  const press = bindFeedback({
    AudioContext: class { constructor() { audio++; throw Error('blocked'); } },
    navigator: {vibrate() { vibration++; throw Error('blocked'); }}
  }, sound, haptic);
  press();
  assert.equal(audio + vibration, 0);
  sound.checked = haptic.checked = true;
  press();
  assert.equal(audio + vibration, 2);
  assert.ok(!sound.checked && !haptic.checked);
});
