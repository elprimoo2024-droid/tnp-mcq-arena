import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

await import(`file://${path.join(ROOT, "js/topics-meta.js").replace(/\\/g, "/")}`);
await import(`file://${path.join(ROOT, "js/shuffle.js").replace(/\\/g, "/")}`);

const TOPICS = globalThis.TNP_TOPICS_META;
const { isShuffleUnsafeOption } = globalThis.TNP_SHUFFLE;

const ALLOWED_LANGUAGES = new Set([
  "Java",
  "SQL"
]);

const ALLOWED_TYPES = new Set([
  "Output Tracing",
  "Bug & Error",
  "Conceptual Trap",
  "Dry Run",
  "Complexity",
  "Memory & Semantics",
  "SQL Query",
  "Algorithm Design"
]);

const ALLOWED_DIFFICULTIES = new Set(["Easy", "Medium", "Hard"]);

const topicFlagIdx = process.argv.indexOf("--topic");
const onlyTopic = topicFlagIdx !== -1 ? process.argv[topicFlagIdx + 1] : null;
const allowPartial = process.argv.includes("--partial");

const errors = [];
const warnings = [];
const globalIds = new Set();
const globalPrompts = new Map();
let totalQuestions = 0;

function normalizePromptKey(q) {
  return `${q.question}\n---\n${q.code || ""}`
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

for (const meta of TOPICS) {
  if (onlyTopic && meta.slug !== onlyTopic) continue;

  const fullPath = path.join(ROOT, meta.file);
  if (!fs.existsSync(fullPath)) {
    if (!allowPartial) {
      errors.push(`Missing topic file: ${meta.file}`);
    }
    continue;
  }

  globalThis.TNP_BANK = globalThis.TNP_BANK || {};
  await import(`file://${fullPath.replace(/\\/g, "/")}?t=${Date.now()}`);
  const list = globalThis.TNP_BANK[meta.slug];

  if (!Array.isArray(list)) {
    errors.push(`${meta.file}: TNP_BANK["${meta.slug}"] is not an array.`);
    continue;
  }

  if (list.length !== meta.targetCount) {
    errors.push(
      `${meta.slug}: Expected ${meta.targetCount} questions, found ${list.length}.`
    );
  }

  const diffCounts = { Easy: 0, Medium: 0, Hard: 0 };
  const idxCounts = [0, 0, 0, 0];
  const langCounts = {};
  const typeCounts = {};

  list.forEach((q, idx) => {
    const loc = `${meta.slug}[${idx}] (${q?.id || "no-id"})`;

    if (!q || typeof q !== "object") {
      errors.push(`${loc}: Question entry is not an object.`);
      return;
    }

    if (!q.id || typeof q.id !== "string") {
      errors.push(`${loc}: Missing id.`);
    } else if (globalIds.has(q.id)) {
      errors.push(`${loc}: Duplicate id "${q.id}".`);
    } else {
      globalIds.add(q.id);
    }

    if (q.topic !== meta.name) {
      errors.push(`${loc}: topic "${q.topic}" !== "${meta.name}".`);
    }
    if (q.topicSlug !== meta.slug) {
      errors.push(`${loc}: topicSlug "${q.topicSlug}" !== "${meta.slug}".`);
    }
    if (!q.subtopic || typeof q.subtopic !== "string" || q.subtopic.trim().length < 2) {
      errors.push(`${loc}: Missing or empty subtopic.`);
    }
    if (!ALLOWED_LANGUAGES.has(q.language)) {
      errors.push(`${loc}: Invalid language "${q.language}".`);
    } else {
      langCounts[q.language] = (langCounts[q.language] || 0) + 1;
    }
    if (!ALLOWED_TYPES.has(q.questionType)) {
      errors.push(`${loc}: Invalid questionType "${q.questionType}".`);
    } else {
      typeCounts[q.questionType] = (typeCounts[q.questionType] || 0) + 1;
    }
    if (!ALLOWED_DIFFICULTIES.has(q.difficulty)) {
      errors.push(`${loc}: Invalid difficulty "${q.difficulty}".`);
    } else {
      diffCounts[q.difficulty]++;
    }
    if (!q.pattern || typeof q.pattern !== "string" || q.pattern.trim().length < 3) {
      errors.push(`${loc}: Missing pattern source tag.`);
    }
    if (!q.question || typeof q.question !== "string" || q.question.trim().length < 15) {
      errors.push(`${loc}: Question text too short or missing.`);
    }
    if (typeof q.code !== "string") {
      errors.push(`${loc}: code must be a string (use "" if none).`);
    }

    if (!Array.isArray(q.options) || q.options.length !== 4) {
      errors.push(`${loc}: options must be an array of length 4.`);
    } else {
      const seenOpts = new Set();
      q.options.forEach((opt, oi) => {
        if (typeof opt !== "string" || !opt.trim()) {
          errors.push(`${loc}: Option ${oi} is empty.`);
          return;
        }
        const norm = opt.trim().toLowerCase();
        if (seenOpts.has(norm)) {
          errors.push(`${loc}: Duplicate option "${opt}".`);
        }
        seenOpts.add(norm);

        if (isShuffleUnsafeOption(opt)) {
          errors.push(
            `${loc}: Option ${oi} ("${opt}") contains shuffle-unsafe positional phrasing.`
          );
        }
      });
    }

    if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) {
      errors.push(`${loc}: correctIndex must be integer 0..3.`);
    } else {
      idxCounts[q.correctIndex]++;
    }

    if (!q.explanation || typeof q.explanation !== "string" || q.explanation.trim().length < 45) {
      errors.push(`${loc}: Explanation must be at least 45 characters explaining why.`);
    }
    if (!q.takeaway || typeof q.takeaway !== "string" || q.takeaway.trim().length < 10) {
      errors.push(`${loc}: Takeaway must be at least 10 characters.`);
    }

    const promptKey = normalizePromptKey(q);
    if (globalPrompts.has(promptKey)) {
      errors.push(
        `${loc}: Duplicate question+code prompt matches ${globalPrompts.get(promptKey)}.`
      );
    } else {
      globalPrompts.set(promptKey, q.id);
    }
  });

  if (list.length === meta.targetCount) {
    if (diffCounts.Easy < 20 || diffCounts.Medium < 40 || diffCounts.Hard < 25) {
      warnings.push(
        `${meta.slug}: Skewed difficulty mix E:${diffCounts.Easy} M:${diffCounts.Medium} H:${diffCounts.Hard}`
      );
    }
    const maxIdx = Math.max(...idxCounts);
    if (maxIdx > 68) {
      warnings.push(
        `${meta.slug}: Raw correctIndex skewed (${idxCounts.join("/")})`
      );
    }
  }

  totalQuestions += list.length;
  console.log(
    `[OK/SCAN] ${meta.slug.padEnd(26)} count=${String(list.length).padStart(3)} | E:${diffCounts.Easy} M:${diffCounts.Medium} H:${diffCounts.Hard} | idx:${idxCounts.join(",")}`
  );
}

const weightSum = TOPICS.reduce((acc, t) => acc + t.mockWeight35, 0);
if (weightSum !== 35) {
  errors.push(`TNP 35-Q mock weights sum to ${weightSum}, expected 35.`);
}

console.log(`\nTotal scanned questions: ${totalQuestions}`);
if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  warnings.forEach((w) => console.log(`  WARN: ${w}`));
}

if (errors.length > 0) {
  console.error(`\nValidation FAILED with ${errors.length} error(s):`);
  errors.slice(0, 60).forEach((e) => console.error(`  ERR: ${e}`));
  if (errors.length > 60) {
    console.error(`  ...and ${errors.length - 60} more errors.`);
  }
  process.exit(1);
}

console.log("\nValidation PASSED.");
