// EXECUTABLE TESTS: run with `node --test experiments/local-preferences.test.mjs`.
import assert from "node:assert/strict";
import test from "node:test";
import {
  createEmptyPreferences,
  loadPreferences,
  PREFERENCES_KEY,
  saveSelectedWordIds,
} from "./local-preferences.mjs";

/**
 * PURPOSE: Build an in-memory stand-in for the Promise-based browser storage API.
 * INPUT: Optional initial key/value records and an optional method that should fail.
 * OUTPUT: A fake adapter exposing async get(key) and set(record) methods.
 * DEPENDENCIES: The supplied seed object and JavaScript Map.
 * DOES NOT: Simulate real browser persistence, quotas, or cross-context locking.
 */
function makeFakeStorage(initialRecords = {}, failingMethod = null) {
  const records = new Map(Object.entries(initialRecords));

  return {
    async get(key) {
      if (failingMethod === "get") throw new Error("simulated read failure");
      return { [key]: records.get(key) };
    },
    async set(record) {
      if (failingMethod === "set") throw new Error("simulated write failure");
      for (const [key, value] of Object.entries(record)) records.set(key, value);
    },
  };
}

/**
 * PURPOSE: Produce valid fixture data for tests without making it a product default.
 * INPUT: Optional property overrides for one test scenario.
 * OUTPUT: A fresh valid experiment preference object.
 * DEPENDENCIES: The experiment's createEmptyPreferences helper.
 * DOES NOT: Persist data or define approved user-facing defaults.
 */
function makeFixture(overrides = {}) {
  return {
    ...createEmptyPreferences(),
    filteringEnabled: true,
    selectedWordIds: ["apple", "orange"], // Test examples only; not shipped defaults.
    captionMaskingEnabled: true,
    ...overrides,
  };
}

/** PURPOSE: Prove selected IDs round-trip. INPUT: none. OUTPUT: assertions. DEPENDENCIES: fake adapter and experiment API. DOES NOT: test a live browser. */
test("saves and loads selected word IDs", async () => {
  const storage = makeFakeStorage();

  const saved = await saveSelectedWordIds(storage, ["Apple", "orange"]);
  const loaded = await loadPreferences(storage);

  assert.deepEqual(saved.selectedWordIds, ["apple", "orange"]);
  assert.deepEqual(loaded.selectedWordIds, ["apple", "orange"]);
});

/** PURPOSE: Prove an empty selection clears IDs. INPUT: none. OUTPUT: assertions. DEPENDENCIES: seeded fake adapter. DOES NOT: define product defaults. */
test("empty selected-word list is valid and clears prior selection", async () => {
  const storage = makeFakeStorage({ [PREFERENCES_KEY]: makeFixture() });

  const saved = await saveSelectedWordIds(storage, []);
  const loaded = await loadPreferences(storage);

  assert.deepEqual(saved.selectedWordIds, []);
  assert.deepEqual(loaded.selectedWordIds, []);
});

/** PURPOSE: Prove first-use reads return empty values. INPUT: none. OUTPUT: assertions. DEPENDENCIES: fake adapter. DOES NOT: persist defaults. */
test("missing data returns empty experiment preferences without writing them", async () => {
  const storage = makeFakeStorage();

  const loaded = await loadPreferences(storage);

  assert.deepEqual(loaded, createEmptyPreferences());
  assert.equal((await storage.get(PREFERENCES_KEY))[PREFERENCES_KEY], undefined);
});

/** PURPOSE: Prove malformed field types are rejected. INPUT: none. OUTPUT: rejection assertions. DEPENDENCIES: fake adapter. DOES NOT: repair malformed data. */
test("invalid preference property types are rejected", async () => {
  const malformed = makeFixture({ selectedWordIds: "apple" });
  const storage = makeFakeStorage({ [PREFERENCES_KEY]: malformed });

  await assert.rejects(loadPreferences(storage), /selectedWordIds must be an array/);
  await assert.rejects(saveSelectedWordIds(storage, ["pear"]), /selectedWordIds must be an array/);
});

/** PURPOSE: Prove case-equivalent duplicate IDs are rejected. INPUT: none. OUTPUT: rejection assertions. DEPENDENCIES: fake adapter. DOES NOT: choose duplicate resolution policy. */
test("duplicate IDs after case normalization are rejected", async () => {
  const storage = makeFakeStorage();

  await assert.rejects(saveSelectedWordIds(storage, ["Apple", "apple"]), /duplicates/);
  await assert.rejects(
    loadPreferences(makeFakeStorage({ [PREFERENCES_KEY]: makeFixture({ selectedWordIds: ["apple", "APPLE"] }) })),
    /duplicate IDs/,
  );
});

/** PURPOSE: Prove consistent ID normalization. INPUT: none. OUTPUT: assertions. DEPENDENCIES: fake adapter. DOES NOT: normalize display labels. */
test("word IDs are trimmed and lowercased consistently", async () => {
  const storage = makeFakeStorage();

  const saved = await saveSelectedWordIds(storage, ["  APPLE  "]);

  assert.deepEqual(saved.selectedWordIds, ["apple"]);
});

/** PURPOSE: Prove updates preserve other settings. INPUT: none. OUTPUT: assertions. DEPENDENCIES: seeded fake adapter. DOES NOT: test simultaneous writers. */
test("updating selected IDs preserves unrelated and independent settings", async () => {
  const original = makeFixture({
    captionMaskingEnabled: false,
    selectedWordAudioMuteEnabled: true,
    futureSettingFromAnotherComponent: { keep: true },
  });
  const storage = makeFakeStorage({ [PREFERENCES_KEY]: original });

  const saved = await saveSelectedWordIds(storage, ["pear"]);

  assert.equal(saved.captionMaskingEnabled, false);
  assert.equal(saved.selectedWordAudioMuteEnabled, true);
  assert.deepEqual(saved.futureSettingFromAnotherComponent, { keep: true });
});

/** PURPOSE: Prove read failures surface. INPUT: none. OUTPUT: rejection assertion. DEPENDENCIES: failing fake adapter. DOES NOT: hide or retry errors. */
test("storage read errors are reported", async () => {
  await assert.rejects(loadPreferences(makeFakeStorage({}, "get")), /Preference storage get failed/);
});

/** PURPOSE: Prove write failures reject. INPUT: none. OUTPUT: rejection assertion. DEPENDENCIES: failing fake adapter. DOES NOT: claim persistence. */
test("storage write errors reject instead of reporting a false save", async () => {
  await assert.rejects(saveSelectedWordIds(makeFakeStorage({}, "set"), ["apple"]), /Preference storage set failed/);
});
