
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
