
/**
 * PURPOSE:
 * Connect the ISWEEP2 popup to our existing
 * selected-word matching function.
 *
 * INPUT:
 * The text entered into the popup.
 *
 * OUTPUT:
 * Displays the matched words and their count.
 *
 * DEPENDENCIES:
 * word-matcher.mjs and word-library.mjs.
 *
 * DOES NOT:
 * Save preferences or change YouTube audio.
 */

import { findSelectedWords } from "./src/word-matcher.mjs";

import { TEST_WORD_LIBRARY } from "./src/word-library.mjs";

// Find the user-interface elements.
const captionInput = document.querySelector("#caption");
const checkButton = document.querySelector("#checkButton");
const resultDisplay = document.querySelector("#result");

// Temporary choices for our first popup experiment.
// Later these will come from saved user preferences.
const selectedIds = ["test-apple", "test-orange"];

/**
 * PURPOSE:
 * Run our matcher when the user clicks the button.
 *
 * INPUT:
 * Current text inside the caption field.
 *
 * OUTPUT:
 * Updates the visible result message.
 *
 * DEPENDENCIES:
 * findSelectedWords and the popup elements.
 *
 * DOES NOT:
 * Mute audio or change the original video.
 */
function checkCaption() {

  // Read the text entered by the user.
  const caption = captionInput.value;

  // Call the matcher you already wrote!
  const matches = findSelectedWords(
    caption,
    selectedIds,
    TEST_WORD_LIBRARY
  );

  // Collect only the matched words.
  const words = matches.map(match => match.word);

  // Display the results safely as plain text.
  resultDisplay.textContent =
    `Found ${matches.length}: ${words.join(", ")}`;
}

// Run our function when the button is clicked.
checkButton.addEventListener("click", checkCaption);
