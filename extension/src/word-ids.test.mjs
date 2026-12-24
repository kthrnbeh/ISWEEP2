
/**
 * PURPOSE:
 * Test whether normalizeWordId() works correctly
 * with different kinds of inputs.
 *
 * DEPENDENCIES:
 * Node.js built-in testing tools and
 * our own word-ids.mjs file.
 *
 * DOES NOT:
 * Change preferences or interact with YouTube.
 */

// Import Node's built-in test function.
import test from "node:test";

// Import the function used to compare results.
import assert from "node:assert/strict";

// Import the function YOU created.
import { normalizeWordId } from "./word-ids.mjs";


/**
 * PURPOSE:
 * Verify that spaces and uppercase letters
 * are handled correctly.
 */
test("normalizes selected word IDs", () => {

  // Give our function a word with extra spaces.
  const actual = normalizeWordId(" APPLE ");

  // This is what we expect the result to be.
  const expected = "apple";

  // The test passes if both values match.
  assert.equal(actual, expected);

});


/**
 * PURPOSE:
 * Verify that empty words are rejected.
 */
test("rejects empty word IDs", () => {

  // An empty or whitespace-only ID is invalid.
  assert.throws(() => normalizeWordId("   "), TypeError);

});


/**
 * PURPOSE:
 * Verify that a number cannot be used
 * as a word ID.
 */
test("rejects numbers", () => {

  // A number is not a string.
  assert.throws(() => normalizeWordId(123), TypeError);

});
