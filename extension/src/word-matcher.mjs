
/**
 * PURPOSE:
 * Find individually selected words inside text.
 *
 * INPUT:
 * captionText: text to search.
 * selectedWordIds: array of selected library IDs.
 * library: available test word entries.
 *
 * OUTPUT:
 * Array of matching words and their text positions.
 *
 * DEPENDENCIES:
 * Built-in JavaScript string and array methods.
 *
 * DOES NOT:
 * Read Chrome storage, mute audio, or
 * create spoken-word timestamps.
 */

export function findSelectedWords(
  captionText,
  selectedWordIds,
  library
) {

  // Reject invalid inputs before matching.
  if (
    typeof captionText !== "string" ||
    !Array.isArray(selectedWordIds) ||
    !Array.isArray(library)
  ) {
    throw new TypeError("Invalid matcher input.");
  }

  // PURPOSE:
  // Validate every library entry before matching.
  // This ensures the matcher receives usable IDs
  // and word strings.
  //
  // INPUT:
  // The library array supplied to findSelectedWords().
  //
  // OUTPUT:
  // Throws TypeError if any entry is malformed.
  //
  // DEPENDENCIES:
  // Built-in JavaScript types and string methods.
  //
  // DOES NOT:
  // Modify library entries or saved selections.

  for (const entry of library) {

    // Every entry must be an object, not null.
    if (
      !entry ||
      typeof entry !== "object" ||
      Array.isArray(entry)
    ) {
      throw new TypeError("Library entry must be an object.");
    }

    // Each entry needs a non-empty string ID.
    if (
      typeof entry.id !== "string" ||
      entry.id.trim() === ""
    ) {
      throw new TypeError("Library entry ID must be text.");
    }

    // Each entry needs a non-empty string word.
    if (
      typeof entry.word !== "string" ||
      entry.word.trim() === ""
    ) {
      throw new TypeError("Library word must be text.");
    }

  }

  // Keep only library entries the user selected.
  const selectedEntries = library.filter(
    entry => selectedWordIds.includes(entry.id)
  );

  // Create an empty array for our matches.
  const matches = [];

  // Find word tokens, including Unicode letters.
  const tokens = captionText.matchAll(
    /[\p{L}\p{N}]+/gu
  );

  // Examine each word found in the caption.
  for (const token of tokens) {

    // Get the word in lowercase.
    const word = token[0].toLowerCase();

    // Look for a selected library entry.
    const entry = selectedEntries.find(
      item => item.word.toLowerCase() === word
    );

    // Ignore words that were not selected.
    if (!entry) {
      continue;
    }

    // Store the match and its position.
    matches.push({
      entryId: entry.id,
      word: token[0],
      startIndex: token.index,
      endIndex: token.index + token[0].length
    });
  }

  // Return all matches to the caller.
  return matches;
}
