import fs from "node:fs";

const cp1 = JSON.parse(fs.readFileSync("data/chunks/coding-problems-1.json", "utf8"));
const q = cp1[28];
q.question = "A sorting routine in Java calls `xorSwap(arr, i, j)`. What happens when `i == j` and `arr[i] == 42`?";
q.code = "static void xorSwap(int[] arr, int i, int j) {\n    arr[i] ^= arr[j];\n    arr[j] ^= arr[i];\n    arr[i] ^= arr[j];\n}";
q.explanation = "When i == j, arr[i] and arr[j] point to the exact same array element. The first statement executes `arr[i] ^= arr[i]`, which equals 0. The element is immediately overwritten with 0, and subsequent XOR operations with 0 leave it at 0. Thus, XOR swap fails catastrophically when indices alias the same memory location.";
q.takeaway = "In-place XOR swap fails when both indices reference the same array element, zeroing out the value.";
fs.writeFileSync("data/chunks/coding-problems-1.json", JSON.stringify(cp1, null, 2), "utf8");
console.log("Q28 in coding-problems-1.json fixed to pure Java!");
