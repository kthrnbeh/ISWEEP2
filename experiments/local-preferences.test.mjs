// EXECUTABLE TESTS: run with `node --test experiments/local-preferences.test.mjs`.
import assert from "node:assert/strict";
import test from "node:test";
import {
  createEmptyPreferences,
  createSerializedPreferenceWriter,
  loadPreferences,
  PREFERENCES_KEY,
  saveSelectedWordIds,
  updatePreferenceFields,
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

/**
 * PURPOSE: Force two independent updates to read the same old snapshot before either writes.
 * INPUT: A valid starting preference record.
 * OUTPUT: A fake storage adapter that exposes the final stored value through inspect().
 * DEPENDENCIES: Promise scheduling and structuredClone in the Node test runtime.
 * DOES NOT: Model every browser scheduling detail or add production synchronization.
 */
function makeSnapshotRaceStorage(initialPreferences) {
  let currentValue = structuredClone(initialPreferences);
  let readCount = 0;
  let releaseReaders;
  const readersReleased = new Promise((resolve) => {
    releaseReaders = resolve;
  });

  return {
    async get(key) {
      const snapshot = structuredClone(currentValue);
      readCount += 1;
      if (readCount === 2) releaseReaders();
      await readersReleased;
      return { [key]: snapshot };
    },
    async set(record) {
      currentValue = structuredClone(record[PREFERENCES_KEY]);
    },
    inspect() {
      return structuredClone(currentValue);
    },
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

/** PURPOSE: Prove uppercase saved IDs are rejected, not normalized. INPUT: none. OUTPUT: rejection and unchanged-storage assertions. DEPENDENCIES: fake storage. DOES NOT: delete or repair the record. */
test("uppercase IDs already in storage are rejected and preserved", async () => {
  const malformed = makeFixture({ selectedWordIds: ["Apple"] });
  const storage = makeFakeStorage({ [PREFERENCES_KEY]: malformed });

  await assert.rejects(loadPreferences(storage), /already be lowercase and trimmed/);
  assert.deepEqual((await storage.get(PREFERENCES_KEY))[PREFERENCES_KEY], malformed);
});

/** PURPOSE: Prove saved IDs with surrounding whitespace are rejected and preserved. INPUT: none. OUTPUT: rejection and unchanged-storage assertions. DEPENDENCIES: fake storage. DOES NOT: silently trim saved data. */
test("IDs with surrounding spaces in storage are rejected and preserved", async () => {
  const malformed = makeFixture({ selectedWordIds: [" apple "] });
  const storage = makeFakeStorage({ [PREFERENCES_KEY]: malformed });

  await assert.rejects(loadPreferences(storage), /already be lowercase and trimmed/);
  assert.deepEqual((await storage.get(PREFERENCES_KEY))[PREFERENCES_KEY], malformed);
});

/** PURPOSE: Prove empty stored IDs are invalid. INPUT: none. OUTPUT: rejection assertion. DEPENDENCIES: fake storage. DOES NOT: substitute a default ID. */
test("empty stored IDs are rejected", async () => {
  const storage = makeFakeStorage({ [PREFERENCES_KEY]: makeFixture({ selectedWordIds: [""] }) });

  await assert.rejects(loadPreferences(storage), /Word IDs must not be empty/);
});

/** PURPOSE: Prove a missing version is treated as malformed data. INPUT: none. OUTPUT: rejection and unchanged-storage assertions. DEPENDENCIES: fake storage. DOES NOT: guess a schema version or migrate data. */
test("missing schema version is rejected without deleting the record", async () => {
  const malformed = makeFixture();
  delete malformed.schemaVersion;
  const storage = makeFakeStorage({ [PREFERENCES_KEY]: malformed });

  await assert.rejects(loadPreferences(storage), /Missing preference schemaVersion/);
  assert.deepEqual((await storage.get(PREFERENCES_KEY))[PREFERENCES_KEY], malformed);
});

/** PURPOSE: Prove case-equivalent duplicate IDs are rejected. INPUT: none. OUTPUT: rejection assertions. DEPENDENCIES: fake adapter. DOES NOT: choose duplicate resolution policy. */
test("duplicate IDs after case normalization are rejected", async () => {
  const storage = makeFakeStorage();

  await assert.rejects(saveSelectedWordIds(storage, ["Apple", "apple"]), /duplicates/);
  await assert.rejects(
    loadPreferences(makeFakeStorage({ [PREFERENCES_KEY]: makeFixture({ selectedWordIds: ["apple", "apple"] }) })),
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

/** PURPOSE: Demonstrate stale read-modify-write updates overwriting an unrelated concurrent change. INPUT: none. OUTPUT: assertion that one update is lost. DEPENDENCIES: barrier-controlled fake storage. DOES NOT: imply browser calls have this exact timing. */
test("unserialized read-modify-write calls can lose one concurrent preference change", async () => {
  const storage = makeSnapshotRaceStorage(makeFixture());

  await Promise.all([
    updatePreferenceFields(storage, { selectedWordIds: ["pear"] }),
    updatePreferenceFields(storage, { captionMaskingEnabled: false }),
  ]);

  const finalPreferences = storage.inspect();
  assert.notDeepEqual(
    { selectedWordIds: finalPreferences.selectedWordIds, captionMaskingEnabled: finalPreferences.captionMaskingEnabled },
    { selectedWordIds: ["pear"], captionMaskingEnabled: false },
  );
});

/** PURPOSE: Prove the proposed single writer applies concurrent patches in order. INPUT: none. OUTPUT: assertion that both changes survive. DEPENDENCIES: serialized writer and fake storage. DOES NOT: coordinate separate contexts or replace a service worker. */
test("serialized writer preserves both queued preference changes", async () => {
  const storage = makeFakeStorage({ [PREFERENCES_KEY]: makeFixture() });
  const writer = createSerializedPreferenceWriter(storage);

  await Promise.all([
    writer.update({ selectedWordIds: ["pear"] }),
    writer.update({ captionMaskingEnabled: false }),
  ]);

  const finalPreferences = await loadPreferences(storage);
  assert.deepEqual(finalPreferences.selectedWordIds, ["pear"]);
  assert.equal(finalPreferences.captionMaskingEnabled, false);
});
