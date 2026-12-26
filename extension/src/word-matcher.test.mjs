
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

/**
 * PURPOSE:
 * Verify that matched words have the correct
 * beginning and ending text positions.
 *
 * INPUT:
 * A caption containing apple and orange.
 *
 * OUTPUT:
 * A passing test when positions are correct.
 *
 * DEPENDENCIES:
 * findSelectedWords, TEST_WORD_LIBRARY, assert.
 *
 * DOES NOT:
 * Calculate video timestamps or mute audio.
 */
test("returns correct text positions", () => {

  // Search this example caption.
  const matches = findSelectedWords(
    "Apple, pineapple, and orange!",
    ["test-apple", "test-orange"],
    TEST_WORD_LIBRARY
  );

  // Apple occupies characters 0 through 4.
  assert.equal(matches[0].startIndex, 0);
  assert.equal(matches[0].endIndex, 5);

  // Orange occupies characters 22 through 27.
  assert.equal(matches[1].startIndex, 22);
  assert.equal(matches[1].endIndex, 28);

});

/**
 * PURPOSE:
 * Verify selected words must be supplied
 * in an array.
 *
 * INPUT:
 * A string instead of an array.
 *
 * OUTPUT:
 * The function should throw TypeError.
 *
 * DEPENDENCIES:
 * findSelectedWords, assert.
 *
 * DOES NOT:
 * Change saved preferences.
 */
test("rejects invalid selected-word lists", () => {

  // "apple" is a string, not an array.
  assert.throws(
    () => findSelectedWords(
      "apple orange",
      "apple",
      TEST_WORD_LIBRARY
    ),
    TypeError
  );

});


/**
 * PURPOSE:
 * Verify the library must also be an array.
 *
 * INPUT:
 * An object instead of an array.
 *
 * OUTPUT:
 * The function should throw TypeError.
 *
 * DEPENDENCIES:
 * findSelectedWords, assert.
 *
 * DOES NOT:
 * Change or repair the library.
 */
test("rejects invalid libraries", () => {

  // An object is not the expected library array.
  assert.throws(
    () => findSelectedWords(
      "apple",
      ["test-apple"],
      { id: "test-apple", word: "apple" }
    ),
    TypeError
  );

});

/**
 * PURPOSE:
 * Verify library words must be strings.
 *
 * INPUT:
 * A library entry containing a number.
 *
 * OUTPUT:
 * TypeError instead of an unexpected crash.
 *
 * DEPENDENCIES:
 * findSelectedWords, assert.
 *
 * DOES NOT:
 * Modify the library.
 */
test("rejects numeric library words", () => {

  const invalidLibrary = [
    { id: "test-apple", word: 123 }
  ];

  assert.throws(
    () => findSelectedWords(
      "apple",
      ["test-apple"],
      invalidLibrary
    ),
    TypeError
  );

});


/**
 * PURPOSE:
 * Verify library entries require valid IDs.
 *
 * INPUT:
 * An entry with an empty ID.
 *
 * OUTPUT:
 * TypeError.
 *
 * DEPENDENCIES:
 * findSelectedWords, assert.
 *
 * DOES NOT:
 * Generate a replacement ID.
 */
test("rejects empty library IDs", () => {

  const invalidLibrary = [
    { id: "", word: "apple" }
  ];

  assert.throws(
    () => findSelectedWords(
      "apple",
      ["test-apple"],
      invalidLibrary
    ),
    TypeError
  );

});


/**
 * PURPOSE:
 * Verify null cannot be used as a library entry.
 *
 * INPUT:
 * A library containing null.
 *
 * OUTPUT:
 * TypeError.
 *
 * DEPENDENCIES:
 * findSelectedWords, assert.
 *
 * DOES NOT:
 * Repair invalid library data.
 */
test("rejects null library entries", () => {

  assert.throws(
    () => findSelectedWords(
      "apple",
      ["test-apple"],
      [null]
    ),
    TypeError
  );

});

/**
 * PURPOSE:
 * Verify library words must be strings.
 *
 * INPUT:
 * A library entry containing a number.
 *
 * OUTPUT:
 * TypeError instead of an unexpected crash.
 *
 * DEPENDENCIES:
 * findSelectedWords, assert.
 *
 * DOES NOT:
 * Modify the library.
 */
test("rejects numeric library words", () => {

  const invalidLibrary = [
    { id: "test-apple", word: 123 }
  ];

  assert.throws(
    () => findSelectedWords(
      "apple",
      ["test-apple"],
      invalidLibrary
    ),
    TypeError
  );

});


/**
 * PURPOSE:
 * Verify library entries require valid IDs.
 *
 * INPUT:
 * An entry with an empty ID.
 *
 * OUTPUT:
 * TypeError.
 *
 * DEPENDENCIES:
 * findSelectedWords, assert.
 *
 * DOES NOT:
 * Generate a replacement ID.
 */
test("rejects empty library IDs", () => {

  const invalidLibrary = [
    { id: "", word: "apple" }
  ];

  assert.throws(
    () => findSelectedWords(
      "apple",
      ["test-apple"],
      invalidLibrary
    ),
    TypeError
  );

});


/**
 * PURPOSE:
 * Verify null cannot be used as a library entry.
 *
 * INPUT:
 * A library containing null.
 *
 * OUTPUT:
 * TypeError.
 *
 * DEPENDENCIES:
 * findSelectedWords, assert.
 *
 * DOES NOT:
 * Repair invalid library data.
 */
test("rejects null library entries", () => {

  assert.throws(
    () => findSelectedWords(
      "apple",
      ["test-apple"],
      [null]
    ),
    TypeError
  );

});

