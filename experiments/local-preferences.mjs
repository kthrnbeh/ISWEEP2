// EXECUTABLE EXPERIMENT: isolated local preference storage, not filtering logic.

export const PREFERENCES_KEY = "isweep2.localPreferencesExperiment";

/**
 * PURPOSE: Create a fresh empty preference value for first use.
 * INPUT: None.
 * OUTPUT: A new default preference object.
 * DEPENDENCIES: None.
 * DOES NOT: Read or write storage, choose product defaults, or apply filtering.
 */
export function createEmptyPreferences() {
  return {
    schemaVersion: 1, // Experiment format version; not an approved production schema.
    filteringEnabled: false, // Master setting; no matching behavior is implemented here.
    selectedWordIds: [], // Stable IDs selected by the user; empty is valid.
    captionMaskingEnabled: false, // Independent preference flag; no renderer exists here.
    selectedWordAudioMuteEnabled: false, // Independent preference flag; no audio control exists here.
    selectedCategoryIds: [], // Reserved for future category selection.
    customTerms: [], // Reserved for a future user-term format that still needs approval.
  };
}

/**
 * PURPOSE: Check the known experiment fields before data is used or updated.
 * INPUT: A candidate value read from storage or supplied by a caller.
 * OUTPUT: The validated object, retaining unrelated properties for forward compatibility.
 * DEPENDENCIES: JavaScript type checks only.
 * DOES NOT: Repair corrupt data, migrate schemas, or decide filtering behavior.
 */
export function validatePreferences(candidate) {
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
    throw new TypeError("Preferences must be an object.");
  }

  if (candidate.schemaVersion !== 1) {
    throw new TypeError("Unsupported preference schemaVersion.");
  }

  for (const propertyName of [
    "filteringEnabled",
    "captionMaskingEnabled",
    "selectedWordAudioMuteEnabled",
  ]) {
    if (typeof candidate[propertyName] !== "boolean") {
      throw new TypeError(`${propertyName} must be a boolean.`);
    }
  }

  for (const propertyName of ["selectedWordIds", "selectedCategoryIds", "customTerms"]) {
    if (!Array.isArray(candidate[propertyName])) {
      throw new TypeError(`${propertyName} must be an array.`);
    }
  }

  const normalizedIds = candidate.selectedWordIds.map(normalizeWordId);
  if (new Set(normalizedIds).size !== normalizedIds.length) {
    throw new TypeError("selectedWordIds must not contain duplicate IDs.");
  }

  for (const categoryId of candidate.selectedCategoryIds) {
    if (typeof categoryId !== "string" || categoryId.trim() === "") {
      throw new TypeError("selectedCategoryIds must contain non-empty strings.");
    }
  }

  return candidate;
}

/**
 * PURPOSE: Normalize a selected word ID consistently before storage.
 * INPUT: One candidate ID string.
 * OUTPUT: A trimmed lowercase ID string.
 * DEPENDENCIES: JavaScript String methods.
 * DOES NOT: Verify that the ID exists in a word library or change display text.
 */
export function normalizeWordId(wordId) {
  if (typeof wordId !== "string") {
    throw new TypeError("Word IDs must be strings.");
  }

  const normalizedId = wordId.trim().toLowerCase();
  if (normalizedId === "") {
    throw new TypeError("Word IDs must not be empty.");
  }

  return normalizedId;
}

/**
 * PURPOSE: Load and validate the experiment preferences, using empty values when no record exists.
 * INPUT: A storage adapter with Promise-based get(key).
 * OUTPUT: The stored preference record or a fresh empty preference record.
 * DEPENDENCIES: The injected browser-storage adapter; Chrome storage errors reject the Promise.
 * DOES NOT: Save defaults, silently repair malformed records, or run filtering.
 */
export async function loadPreferences(storage) {
  const storedValues = await readStorage(storage, "get", PREFERENCES_KEY);
  const candidate = storedValues[PREFERENCES_KEY];

  if (candidate === undefined) {
    return createEmptyPreferences();
  }

  return validatePreferences(candidate);
}

/**
 * PURPOSE: Replace the selected word IDs while retaining other known and unrelated settings.
 * INPUT: A storage adapter and an array of selected word ID strings.
 * OUTPUT: The saved preference object after storage confirms the write.
 * DEPENDENCIES: Injected Promise-based get(key) and set(record) storage methods.
 * DOES NOT: Claim success after a failed write, match words, or enable audio/caption actions.
 */
export async function saveSelectedWordIds(storage, selectedWordIds) {
  if (!Array.isArray(selectedWordIds)) {
    throw new TypeError("Selected word IDs must be an array.");
  }

  const normalizedIds = selectedWordIds.map(normalizeWordId);
  if (new Set(normalizedIds).size !== normalizedIds.length) {
    throw new TypeError("Selected word IDs must not contain duplicates.");
  }

  const currentPreferences = await loadPreferences(storage);
  const nextPreferences = validatePreferences({
    ...currentPreferences, // Keep unrelated properties and the independent setting values.
    selectedWordIds: normalizedIds, // An empty array intentionally clears the selection.
  });

  await readStorage(storage, "set", { [PREFERENCES_KEY]: nextPreferences });
  return nextPreferences;
}

/**
 * PURPOSE: Call one Promise-based storage method and add useful context to storage failures.
 * INPUT: A storage adapter, method name, and that method's single argument.
 * OUTPUT: The adapter method result, or a rejected Promise with an operation-specific error.
 * DEPENDENCIES: The injected browser storage object implementing the requested method.
 * DOES NOT: Retry, hide failure, or pretend a failed write succeeded.
 */
async function readStorage(storage, methodName, argument) {
  if (!storage || typeof storage[methodName] !== "function") {
    throw new TypeError(`Storage adapter must provide ${methodName}().`);
  }

  try {
    return await storage[methodName](argument);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`Preference storage ${methodName} failed: ${detail}`, { cause: error });
  }
}
