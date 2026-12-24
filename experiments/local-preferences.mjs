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

  if (!Object.hasOwn(candidate, "schemaVersion")) {
    throw new TypeError("Missing preference schemaVersion.");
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

  for (const propertyName of ["selectedWordIds"]) {
    if (!Array.isArray(candidate[propertyName])) {
      throw new TypeError(`${propertyName} must be an array.`);
    }
  }

  const normalizedIds = candidate.selectedWordIds.map(normalizeWordId);
  if (normalizedIds.some((wordId, index) => wordId !== candidate.selectedWordIds[index])) {
    throw new TypeError("Stored selectedWordIds must already be lowercase and trimmed.");
  }

  if (new Set(normalizedIds).size !== normalizedIds.length) {
    throw new TypeError("selectedWordIds must not contain duplicate IDs.");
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
 * PURPOSE: Apply a small partial preference update after validating the stored record.
 * INPUT: A storage adapter and an object containing supported preference changes.
 * OUTPUT: The complete updated preference object after a successful storage write.
 * DEPENDENCIES: Promise-based storage get/set and this module's validators.
 * DOES NOT: Serialize competing callers, migrate data, or apply filtering.
 */
export async function updatePreferenceFields(storage, changes) {
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
    throw new TypeError("Preference changes must be an object.");
  }

  const allowedProperties = new Set([
    "filteringEnabled",
    "selectedWordIds",
    "captionMaskingEnabled",
    "selectedWordAudioMuteEnabled",
  ]);
  for (const propertyName of Object.keys(changes)) {
    if (!allowedProperties.has(propertyName)) {
      throw new TypeError(`Unsupported preference change: ${propertyName}.`);
    }
  }

  const currentPreferences = await loadPreferences(storage);
  const normalizedChanges = { ...changes };
  if (Object.hasOwn(changes, "selectedWordIds")) {
    if (!Array.isArray(changes.selectedWordIds)) {
      throw new TypeError("Selected word IDs must be an array.");
    }
    normalizedChanges.selectedWordIds = changes.selectedWordIds.map(normalizeWordId);
    if (new Set(normalizedChanges.selectedWordIds).size !== normalizedChanges.selectedWordIds.length) {
      throw new TypeError("Selected word IDs must not contain duplicates.");
    }
  }

  const nextPreferences = validatePreferences({ ...currentPreferences, ...normalizedChanges });
  await readStorage(storage, "set", { [PREFERENCES_KEY]: nextPreferences });
  return nextPreferences;
}

/**
 * PURPOSE: Provide one in-process queue that applies preference patches in order.
 * INPUT: A storage adapter.
 * OUTPUT: An object with update(changes), which resolves to the saved full record.
 * DEPENDENCIES: updatePreferenceFields and the injected browser-storage adapter.
 * DOES NOT: Create a service worker, coordinate separate extension contexts, or add filtering.
 */
export function createSerializedPreferenceWriter(storage) {
  let pendingWrites = Promise.resolve();

  /**
   * PURPOSE: Queue one patch so each update reads after earlier queued writes finish.
   * INPUT: A supported partial preference object.
   * OUTPUT: A Promise for the successfully written full preference record.
   * DEPENDENCIES: The writer's storage adapter and the queue closure.
   * DOES NOT: Make concurrent writers in other contexts safe; a future service worker must be authoritative.
   */
  function update(changes) {
    const result = pendingWrites.then(() => updatePreferenceFields(storage, changes));
    // Keep the queue usable after one rejected update while returning that rejection to its caller.
    pendingWrites = result.then(() => undefined, () => undefined);
    return result;
  }

  return { update };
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
  return updatePreferenceFields(storage, { selectedWordIds });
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
