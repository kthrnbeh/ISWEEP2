
/**
 * PURPOSE:
 * Test the local preference data contract.
 *
 * INPUT:
 * Valid and invalid preference examples.
 *
 * OUTPUT:
 * Passing or failing automated tests.
 *
 * DEPENDENCIES:
 * Node's test tools and preferences.mjs.
 *
 * DOES NOT:
 * Save Chrome data or change filtering.
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  createDefaultPreferences,
  validatePreferences
} from "./preferences.mjs";

/**
 * PURPOSE:
 * Check that first-use preferences are disabled.
 */
test("creates safe empty defaults", () => {
  const preferences = createDefaultPreferences();

  assert.equal(preferences.filteringEnabled, false);
  assert.deepEqual(preferences.selectedWordIds, []);
  assert.equal(preferences.captionMaskingEnabled, false);
  assert.equal(preferences.selectedWordAudioMuteEnabled, false);
});

/**
 * PURPOSE:
 * Verify a normal preference record is accepted.
 */
test("accepts valid preferences", () => {
  const preferences = {
    ...createDefaultPreferences(),
    filteringEnabled: true,
    selectedWordIds: ["test-apple"]
  };

  assert.equal(
    validatePreferences(preferences),
    preferences
  );
});

/**
 * PURPOSE:
 * Reject incorrect data before matching.
 */
test("rejects invalid preferences", () => {
  const invalid = {
    ...createDefaultPreferences(),
    selectedWordIds: [" TEST-APPLE "]
  };

  assert.throws(
    () => validatePreferences(invalid),
    TypeError
  );
});

/**
 * PURPOSE:
 * Ensure duplicate saved IDs are rejected.
 */
test("rejects duplicate word IDs", () => {
  const invalid = {
    ...createDefaultPreferences(),
    selectedWordIds: ["test-apple", "test-apple"]
  };

  assert.throws(
    () => validatePreferences(invalid),
    TypeError
  );
});
