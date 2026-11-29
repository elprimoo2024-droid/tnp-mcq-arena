# TNP MCQ Arena — Java Core Edition

A zero-dependency Technical Placement & TNP Screening MCQ web application featuring **1,650 curated questions** across **11 core topics (150 questions per topic)**, using **Java as the exclusive core programming language** (with SQL for Database Screening), unbiased **Fisher-Yates option shuffling**, an interactive **Vertical Scrolling Feed**, a **35-question TNP screening mock simulator**, and immediate answer reveal with step-by-step explanations.

## Covered Topics (150 Questions Each = 1,650 Total)

| # | Topic | Language | 35-Q Mock Weight | Focus Areas |
|---|-------|:--------:|:----------------:|-------------|
| 1 | **Programming Fundamentals** | Java | 3 | Java compilation (`javac`), JVM architecture (ClassLoader, Heap, Stack, PC, Metaspace), JIT, access modifiers, `main` signature traps |
| 2 | **Data Types** | Java | 3 | Java 8 primitives, two's complement overflow, IEEE-754 float/double, widening vs narrowing, compound assignment cast, Integer Cache pool (-128..127) |
| 3 | **Operators** | Java | 3 | Precedence & associativity, short-circuit (`&&`, `||` vs `&`, `|`), pre/post increment traps, bitwise shifts (`<<`, `>>`, `>>>` unsigned), modulo with negative operands |
| 4 | **Loops** | Java | 3 | `for`, `while`, `do-while`, enhanced for-each iteration, labeled `break` and `continue`, unreachable statement compiler errors |
| 5 | **Arrays** | Java | 3 | Array allocation, default values, `length` field vs methods, `ArrayIndexOutOfBoundsException`, jagged arrays, array covariance (`ArrayStoreException`), binary search |
| 6 | **Strings** | Java | 3 | String immutability, String Constant Pool (SCP) & `intern()`, `==` vs `.equals()`, `StringBuilder` vs `StringBuffer`, capacity expansion |
| 7 | **Functions** | Java | 3 | Strictly pass-by-value semantics (primitives vs object references), method overloading priority (widening vs boxing vs varargs), static methods, recursion stack |
| 8 | **OOPs** | Java | 4 | Encapsulation, inheritance, method overriding rules, dynamic method dispatch, constructor chaining (`super` and `this`), interfaces (`default`/`static` methods), `final` |
| 9 | **Basic Data Structures** | Java | 4 | Java Collections (`ArrayList`, `LinkedList`, `HashMap`, `HashSet`, `ArrayDeque`, `PriorityQueue`), `hashCode` & `equals` contract, treeification threshold |
| 10 | **SQL** | SQL | 3 | SELECT execution order, WHERE vs HAVING, joins, 3-valued NULL logic, GROUP BY, subqueries, window functions (`RANK`/`DENSE_RANK`), ACID & 1NF-BCNF |
| 11 | **Coding Problems** | Java | 3 | TNP screening algorithms in Java: two-sum, Kadane, Dutch national flag, sliding window, fast-slow pointers, binary search, monotonic stack, DP |

## Key Features

1. **Interactive Vertical Scrolling Feed:**
   - MCQs stream in a natural vertical scroll.
   - Click an option on any card to instantly lock the answer, highlight correct/wrong, and expand the deep **"Why This Is The Answer"** explanation and **"TNP Takeaway"** without losing scroll position.
   - Sticky Question Navigator palette lets you click any question number to smoothly scroll directly to that question.
   - Toggle button lets you switch between **Vertical Feed View** and **Single Card View** on demand.

2. **100% Java Core Language:**
   - All programming code snippets, traces, and explanations are written in standard, idiomatic Java. No C, C++, or Python.

3. **Unbiased True Shuffling:**
   - Seeded Fisher-Yates shuffle engine ensures options can be reshuffled at any time (<kbd>R</kbd> shortcut or topbar button).

## Running Locally

### Option 1: Double-click `start.bat` (Windows)
Double-click `start.bat` in the project folder to launch the server and open your default browser at:
```
http://127.0.0.1:3435
```

### Option 2: Using Node.js
```bash
npm start
```
Then visit `http://127.0.0.1:3435`.

### Option 3: Direct Browser Open
Open `index.html` directly in any modern web browser.

## Validation & Testing

```bash
npm run build-bank   # Compiles all 11 topic JSON chunks into data/*.js
npm run validate     # Full validation across 1,650 questions (Java/SQL language rules, schema, no positional traps)
npm test             # Runs test engine, Fisher-Yates uniformity, and 35-Q mock grading
```
