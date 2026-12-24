
/**
 * PURPOSE:
 * Standardize a selected word ID so ISWEEP2
 * stores and compares IDs consistently.
 *
 * INPUT:
 * One word ID, such as " APPLE ".
 *
 * OUTPUT:
 * A lowercase word ID without spaces
 * at the beginning or end.
 *
 * DEPENDENCIES:
 * Built-in JavaScript string methods.
 *
 * DOES NOT:
 * Save preferences, analyze captions,
 * or mute any video.
 */

export function normalizeWordId(wordId) {

  // Make sure the incoming value is text.
  if (typeof wordId !== "string") {
    throw new TypeError("Word ID must be text.");
  }

  // Remove extra spaces and lowercase the ID.
  const normalized = wordId.trim().toLowerCase();

  // Reject empty IDs.
  if (normalized === "") {
    throw new TypeError("Word ID cannot be empty.");
  }

  // Give the standardized ID back to the caller.
  return normalized;
}
