
/**
 * PURPOSE:
 * Check our test word library for expected data.
 *
 * DEPENDENCIES:
 * Node's built-in testing tools and
 * word-library.mjs.
 *
 * DOES NOT:
 * Modify the library or save user settings.
 */

import test from "node:test";
import assert from "node:assert/strict";

import { TEST_WORD_LIBRARY } from "./word-library.mjs";

/**
 * PURPOSE:
 * Verify that our library contains three entries.
 */
test("library contains three test words", () => {

  // length counts the items in an array.
  assert.equal(TEST_WORD_LIBRARY.length, 3);

});

/**
 * PURPOSE:
 * Ensure each word has a unique ID.
 */
test("library IDs are unique", () => {

  // Create an array containing only the IDs.
  const ids = TEST_WORD_LIBRARY.map(entry => entry.id);

  // A Set stores each distinct value once.
  const uniqueIds = new Set(ids);

  // Both counts must match.
  assert.equal(uniqueIds.size, ids.length);

});

/**
 * PURPOSE:
 * Verify that apple is available for testing.
 */
test("apple exists in the word library", () => {

  // some() returns true if an entry matches.
  const exists = TEST_WORD_LIBRARY.some(
    entry => entry.word === "apple"
  );

  assert.equal(exists, true);

});
