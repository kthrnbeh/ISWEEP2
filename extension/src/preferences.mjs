
/**
 * PURPOSE:
 * Create and validate ISWEEP2 preference data.
 *
 * INPUT:
 * A possible preference object.
 *
 * OUTPUT:
 * Valid preferences or a TypeError.
 *
 * DEPENDENCIES:
 * Our normalizeWordId() function.
 *
 * DOES NOT:
 * Save data, access Chrome, detect words,
 * display captions, or control audio.
 */

import { normalizeWordId } from "./word-ids.mjs";

/**
 * PURPOSE:
 * Create fresh, disabled settings for first use.
 *
 * INPUT: None.
 * OUTPUT: A new preference object.
 * DEPENDENCIES: JavaScript only.
 * DOES NOT: Save settings automatically.
 */
export function createDefaultPreferences() {
  return {
    schemaVersion: 1, // Provisional format version.
    filteringEnabled: false, // Master filtering switch.
    selectedWordIds: [], // No words selected initially.
    captionMaskingEnabled: false, // Display option.
    selectedWordAudioMuteEnabled: false // Audio option.
  };
}

/**
 * PURPOSE:
 * Reject invalid preference information.
 *
 * INPUT: A proposed preference object.
 * OUTPUT: The same object if it is valid.
 * DEPENDENCIES: normalizeWordId().
 * DOES NOT: Repair data or change saved values.
 */
export function validatePreferences(preferences) {

  // Reject null, arrays, and non-objects.
  if (
    !preferences ||
    typeof preferences !== "object" ||
    Array.isArray(preferences)
  ) {
    throw new TypeError("Preferences must be an object.");
  }

  // Only our experimental version is supported.
  if (preferences.schemaVersion !== 1) {
    throw new TypeError("Unsupported preference version.");
  }

  // All three switches must be true or false.
  const switches = [
    "filteringEnabled",
    "captionMaskingEnabled",
    "selectedWordAudioMuteEnabled"
  ];

  for (const name of switches) {
    if (typeof preferences[name] !== "boolean") {
      throw new TypeError(`${name} must be a boolean.`);
    }
  }

  // The selected words must be an array.
  if (!Array.isArray(preferences.selectedWordIds)) {
    throw new TypeError("Selected words must be an array.");
  }

  // Validate every saved ID without changing it.
  for (const id of preferences.selectedWordIds) {
    if (normalizeWordId(id) !== id) {
      throw new TypeError("Word IDs must be normalized.");
    }
  }

  // Prevent the same ID appearing twice.
  const uniqueIds = new Set(preferences.selectedWordIds);

  if (uniqueIds.size !== preferences.selectedWordIds.length) {
    throw new TypeError("Duplicate word ID.");
  }

  // The original data was valid.
  return preferences;
}
