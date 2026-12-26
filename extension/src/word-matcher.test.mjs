
/**
 * PURPOSE:
 * Verify that selected-word detection behaves
 * correctly with different caption inputs.
 *
 * DEPENDENCIES:
 * Node's built-in test tools,
 * word-matcher.mjs, and word-library.mjs.
 *
 * DOES NOT:
 * Connect to YouTube or control video audio.
 */

import test from "node:test";
import assert from "node:assert/strict";

import { findSelectedWords } from "./word-matcher.mjs";
import { TEST_WORD_LIBRARY } from "./word-library.mjs";

/**
 * PURPOSE:
 * Check case-insensitive whole-word matching.
 */
test("detects apple and orange", () => {

  // Simulate a caption from YouTube.
  const caption = "Apple, pineapple, and orange!";

  // These are the user's simulated selections.
  const selected = ["test-apple", "test-orange"];

  // Run our matching function.
  const matches = findSelectedWords(
    caption,
    selected,
    TEST_WORD_LIBRARY
  );

  // Apple and orange match, pineapple does not.
  assert.deepEqual(
    matches.map(match => match.entryId),
    ["test-apple", "test-orange"]
  );

});

/**
 * PURPOSE:
 * Ensure no word is matched when nothing
 * has been selected.
 */
test("empty selection produces no matches", () => {

  const matches = findSelectedWords(
    "apple orange",
    [],
    TEST_WORD_LIBRARY
  );

  assert.deepEqual(matches, []);

});

/**
 * PURPOSE:
 * Check that repeated selected words are found.
 */
test("detects repeated words", () => {

  const matches = findSelectedWords(
    "apple apple",
    ["test-apple"],
    TEST_WORD_LIBRARY
  );

  assert.equal(matches.length, 2);

});

/**
 * PURPOSE:
 * Check that invalid input is rejected.
 */
test("rejects non-text captions", () => {

  assert.throws(
    () => findSelectedWords(
      123,
      ["test-apple"],
      TEST_WORD_LIBRARY
    ),
    TypeError
  );

});
