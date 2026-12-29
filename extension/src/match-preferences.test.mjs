
/**
 * PURPOSE:
 * Prove that preferences control word matching.
 *
 * DEPENDENCIES:
 * Node testing tools, our word library,
 * preference functions, and matcher.
 *
 * DOES NOT:
 * Connect to YouTube or mute audio.
 */

import test from "node:test";
import assert from "node:assert/strict";

import { createDefaultPreferences } from "./preferences.mjs";

import { matchWithPreferences } from "./match-preferences.mjs";

import { TEST_WORD_LIBRARY } from "./word-library.mjs";

/**
 * PURPOSE:
 * Confirm that disabled filtering finds nothing.
 */
test("disabled filtering produces no matches", () => {
  const preferences = {
    ...createDefaultPreferences(),
    selectedWordIds: ["test-apple"]
  };

  const matches = matchWithPreferences(
    "apple orange",
    preferences,
    TEST_WORD_LIBRARY
  );

  assert.deepEqual(matches, []);
});

/**
 * PURPOSE:
 * Verify only the selected word is matched.
 */
test("only selected words are detected", () => {
  const preferences = {
    ...createDefaultPreferences(),
    filteringEnabled: true,
    selectedWordIds: ["test-orange"]
  };

  const matches = matchWithPreferences(
    "apple orange banana",
    preferences,
    TEST_WORD_LIBRARY
  );

  assert.deepEqual(
    matches.map(match => match.word),
    ["orange"]
  );
});

/**
 * PURPOSE:
 * Check that an empty selection finds nothing.
 */
test("empty selections find nothing", () => {
  const preferences = {
    ...createDefaultPreferences(),
    filteringEnabled: true
  };

  const matches = matchWithPreferences(
    "apple orange",
    preferences,
    TEST_WORD_LIBRARY
  );

  assert.deepEqual(matches, []);
});

/**
 * PURPOSE:
 * Confirm audio and captions can remain off
 * while word detection still works.
 */
test("matching is separate from output switches", () => {
  const preferences = {
    ...createDefaultPreferences(),
    filteringEnabled: true,
    selectedWordIds: ["test-apple"],
    captionMaskingEnabled: false,
    selectedWordAudioMuteEnabled: false
  };

  const matches = matchWithPreferences(
    "apple",
    preferences,
    TEST_WORD_LIBRARY
  );

  assert.equal(matches.length, 1);
});
