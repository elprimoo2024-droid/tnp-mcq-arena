import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const chunks = fs.readdirSync(path.join(ROOT, "data/chunks")).filter(f => f.endsWith(".json"));
const bannedTerms = [
  "printf",
  "cout",
  "cin >>",
  "malloc",
  "free(",
  "sizeof",
  "std::",
  "#include",
  "nullptr",
  "def ",
  "elif ",
  "__init__",
  "int *",
  "char *"
];

let hits = 0;
let total = 0;

for (const file of chunks) {
  const list = JSON.parse(fs.readFileSync(path.join(ROOT, "data/chunks", file), "utf8"));
  total += list.length;

  for (const q of list) {
    if (q.language !== "Java" && q.language !== "SQL") {
      console.log(`[NON-JAVA/SQL LANG] ${file} ${q.id}: ${q.language}`);
      hits++;
    }

    const text = `${q.question} ${q.code || ""}`;
    for (const term of bannedTerms) {
      if (text.toLowerCase().includes(term.toLowerCase())) {
        console.log(`[SUSPICIOUS TERM "${term}"] ${file} ${q.id}: ${q.question.slice(0, 70)}`);
        hits++;
      }
    }
  }
}

console.log(`\nAudit complete: ${total} questions audited across ${chunks.length} chunks. Found ${hits} issues.`);
