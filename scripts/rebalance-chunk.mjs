import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const chunksDir = path.join(ROOT, "data", "chunks");

export function balanceChunk(filename, target = [13, 12, 12, 13]) {
  const filePath = path.join(chunksDir, filename);
  const list = JSON.parse(fs.readFileSync(filePath, "utf8"));
  
  // We want target distribution: [target[0], target[1], target[2], target[3]]
  const targetMap = [...target];
  let currentCounts = [0, 0, 0, 0];
  list.forEach(q => currentCounts[q.correctIndex]++);

  // Assign each question an evenly distributed target index
  list.forEach((q, idx) => {
    const targetIdx = idx % 4;
    const currentCorrect = q.correctIndex;
    if (currentCorrect !== targetIdx) {
      // Swap options[currentCorrect] and options[targetIdx]
      const temp = q.options[currentCorrect];
      q.options[currentCorrect] = q.options[targetIdx];
      q.options[targetIdx] = temp;
      q.correctIndex = targetIdx;
    }
  });

  const finalCounts = [0, 0, 0, 0];
  list.forEach(q => finalCounts[q.correctIndex]++);
  fs.writeFileSync(filePath, JSON.stringify(list, null, 2), "utf8");
  console.log(`Rebalanced ${filename} -> final counts:`, finalCounts);
}

const fileArg = process.argv[2];
if (fileArg) {
  balanceChunk(fileArg);
}
