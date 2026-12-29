
/**
 * PURPOSE:
 * Match caption text using the user's preferences.
 *
 * INPUT:
 * captionText: text to inspect.
 * preferences: selected IDs and filtering switches.
 * library: available words.
 *
 * OUTPUT:
 * An array of matched words.
 *
 * DEPENDENCIES:
 * validatePreferences() and findSelectedWords().
 *
 * DOES NOT:
 * Access Chrome storage, operate YouTube,
 * or mute video audio.
 */

import { validatePreferences } from "./preferences.mjs";

import { findSelectedWords } from "./word-matcher.mjs";

/**
 * PURPOSE:
 * Decide whether to run our existing matcher.
 *
 * INPUT: Caption text, preferences, library.
 * OUTPUT: Matching words or an empty array.
 * DEPENDENCIES: Two imported functions.
 * DOES NOT: Perform any playback action.
 */
export function matchWithPreferences(
  captionText,
  preferences,
  library
) {

  // First confirm that preferences are valid.
  validatePreferences(preferences);

  // Validate caption and library even if disabled.
  // This keeps bad inputs from being silently accepted.
  if (
    typeof captionText !== "string" ||
    !Array.isArray(library)
  ) {
    throw new TypeError("Invalid matching input.");
  }

  // If the user disabled filtering, stop here.
  if (!preferences.filteringEnabled) {
    return [];
  }

  // If nothing is selected, there is no match.
  if (preferences.selectedWordIds.length === 0) {
    return [];
  }

  // Reuse the matcher YOU already built.
  return findSelectedWords(
    captionText,
    preferences.selectedWordIds,
    library
  );
}
