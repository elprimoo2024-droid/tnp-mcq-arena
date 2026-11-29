import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

await import(`file://${path.join(ROOT, "js/topics-meta.js").replace(/\\/g, "/")}`);
await import(`file://${path.join(ROOT, "js/shuffle.js").replace(/\\/g, "/")}`);
await import(`file://${path.join(ROOT, "js/state.js").replace(/\\/g, "/")}`);

const {
  createSeededRng,
  shuffleArray,
  isShuffleUnsafeOption,
  prepareQuestionInstance,
  reshuffleQuestionInstance
} = globalThis.TNP_SHUFFLE;

test("Fisher-Yates shuffle produces unbiased uniform distribution", () => {
  const rng = createSeededRng(20261128);
  const posCounts = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ];
  const trials = 12000;
  for (let i = 0; i < trials; i++) {
    const out = shuffleArray([0, 1, 2, 3], rng);
    assert.deepEqual([...out].sort((a, b) => a - b), [0, 1, 2, 3]);
    out.forEach((val, pos) => {
      posCounts[val][pos]++;
    });
  }
  // Expected count per cell = 3000; allow generous statistical band [2750, 3250]
  for (let val = 0; val < 4; val++) {
    for (let pos = 0; pos < 4; pos++) {
      assert.ok(
        posCounts[val][pos] >= 2750 && posCounts[val][pos] <= 3250,
        `Biased position count at val=${val}, pos=${pos}: ${posCounts[val][pos]}`
      );
    }
  }
});

test("prepareQuestionInstance preserves exact answer mapping across shuffles", () => {
  const raw = {
    id: "test-001",
    topic: "Operators",
    topicSlug: "operators",
    options: ["Alpha", "Beta", "Gamma", "Delta"],
    correctIndex: 2, // Gamma
    explanation: "Gamma is right.",
    takeaway: "Always track permutation."
  };

  const rng = createSeededRng(99);
  const seenCorrectSlots = new Set();
  for (let i = 0; i < 40; i++) {
    const inst = prepareQuestionInstance(raw, rng, true);
    assert.equal(inst.displayOptions[inst.correctDisplayIndex], "Gamma");
    seenCorrectSlots.add(inst.correctDisplayIndex);

    const reshuffled = reshuffleQuestionInstance(inst, rng);
    assert.equal(reshuffled.displayOptions[reshuffled.correctDisplayIndex], "Gamma");
  }
  assert.equal(seenCorrectSlots.size, 4, "Correct answer should land across all 4 slots");
});

test("isShuffleUnsafeOption flags positional phrases", () => {
  assert.equal(isShuffleUnsafeOption("All of the above"), true);
  assert.equal(isShuffleUnsafeOption("None of the above"), true);
  assert.equal(isShuffleUnsafeOption("Both (a) and (b)"), true);
  assert.equal(isShuffleUnsafeOption("Option C"), true);
  assert.equal(isShuffleUnsafeOption("Compilation error due to dangling reference"), false);
  assert.equal(isShuffleUnsafeOption("O(n log n) time and O(1) auxiliary space"), false);
});

test("TNP 35-question mock weights sum to 35", () => {
  const total = globalThis.TNP_TOPICS_META.reduce((s, t) => s + t.mockWeight35, 0);
  assert.equal(total, 35);
});

test("If full bank exists, build 35-question TNP mock & verify grading", async () => {
  const bankFiles = globalThis.TNP_TOPICS_META.map((m) => path.join(ROOT, m.file));
  if (!bankFiles.every((p) => fs.existsSync(p))) {
    return; // Skip until full bank is built
  }
  globalThis.TNP_BANK = {};
  for (const m of globalThis.TNP_TOPICS_META) {
    await import(`file://${path.join(ROOT, m.file).replace(/\\/g, "/")}`);
  }
  const session = globalThis.TNP_ENGINE.createSession({
    mode: "mock35",
    shuffleQuestions: true,
    shuffleOptions: true,
    seed: 12345
  });
  assert.equal(session.questions.length, 35);
  const ids = new Set(session.questions.map((q) => q.id));
  assert.equal(ids.size, 35);

  // Verify every topic weight matches mockWeight35
  const byTopic = {};
  session.questions.forEach((q) => {
    byTopic[q.topicSlug] = (byTopic[q.topicSlug] || 0) + 1;
  });
  for (const m of globalThis.TNP_TOPICS_META) {
    assert.equal(byTopic[m.slug], m.mockWeight35, `Expected ${m.mockWeight35} for ${m.slug}`);
  }

  // Answer first question correctly and second incorrectly
  const q0 = session.questions[0];
  const r0 = globalThis.TNP_ENGINE.submitAnswer(session, q0.id, q0.correctDisplayIndex);
  assert.equal(r0.isCorrect, true);

  const q1 = session.questions[1];
  const wrongIdx = (q1.correctDisplayIndex + 1) % 4;
  const r1 = globalThis.TNP_ENGINE.submitAnswer(session, q1.id, wrongIdx);
  assert.equal(r1.isCorrect, false);

  const summary = globalThis.TNP_ENGINE.summarizeSession(session);
  assert.equal(summary.answered, 2);
  assert.equal(summary.correct, 1);
  assert.equal(summary.wrong, 1);
});
