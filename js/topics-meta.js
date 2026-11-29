(function (root) {
  const TOPICS_META = [
    {
      index: 1,
      slug: "programming-fundamentals",
      file: "data/01-programming-fundamentals.js",
      prefix: "pf",
      name: "Programming Fundamentals",
      shortName: "Fundamentals",
      targetCount: 150,
      mockWeight35: 3,
      accent: "#38bdf8",
      description:
        "Java compilation vs JVM execution, JVM architecture (Classloader, Method Area, Heap, JVM Stack, PC Register), bytecode verification, JIT compilation, variable scopes, access modifiers, main method signatures, and memory management.",
      sources: [
        "Java Language Specification",
        "SCJP / OCPJP",
        "TCS NQT",
        "Infosys InfyTQ",
        "GeeksforGeeks",
        "GATE CS"
      ]
    },
    {
      index: 2,
      slug: "data-types",
      file: "data/02-data-types.js",
      prefix: "dt",
      name: "Data Types",
      shortName: "Data Types",
      targetCount: 150,
      mockWeight35: 3,
      accent: "#a78bfa",
      description:
        "Java 8 primitive types, two's complement integer overflow, IEEE-754 float/double, implicit widening vs explicit narrowing cast, compound assignment narrowing, Java wrapper classes, autoboxing and the Integer Cache (-128 to 127) pool.",
      sources: [
        "Head First Java / SCJP",
        "Effective Java",
        "Infosys InfyTQ",
        "Wipro NLTH",
        "Sanfoundry",
        "TCS NQT"
      ]
    },
    {
      index: 3,
      slug: "operators",
      file: "data/03-operators.js",
      prefix: "op",
      name: "Operators",
      shortName: "Operators",
      targetCount: 150,
      mockWeight35: 3,
      accent: "#f472b6",
      description:
        "Java operator precedence & associativity, short-circuit evaluation (`&&`, `||` vs `&`, `|`), pre/post increment traps, bitwise masks & shifts (`<<`, `>>`, `>>>` unsigned shift), modulo with negative operands, ternary promotion, and equality (`==` vs `.equals`).",
      sources: [
        "SCJP / Herbert Schildt",
        "TCS NQT",
        "Accenture",
        "CoCubes / eLitmus",
        "GeeksforGeeks",
        "Cognizant"
      ]
    },
    {
      index: 4,
      slug: "loops",
      file: "data/04-loops.js",
      prefix: "lp",
      name: "Loops",
      shortName: "Loops",
      targetCount: 150,
      mockWeight35: 3,
      accent: "#fb923c",
      description:
        "Java for, while, and do-while loops, enhanced for-each iteration, off-by-one boundaries, nested loop complexity, labeled break and continue, loop variable scoping, and Java unreachable statement compiler error traps.",
      sources: [
        "Head First Java",
        "TCS NQT",
        "Cognizant GenC",
        "Infosys",
        "HackerRank",
        "AMCAT"
      ]
    },
    {
      index: 5,
      slug: "arrays",
      file: "data/05-arrays.js",
      prefix: "ar",
      name: "Arrays",
      shortName: "Arrays",
      targetCount: 150,
      mockWeight35: 3,
      accent: "#34d399",
      description:
        "Java array allocation, default element initialization, length field vs methods, ArrayIndexOutOfBoundsException, multidimensional and jagged arrays, array cloning, System.arraycopy, Arrays.sort/binarySearch, and array covariance (ArrayStoreException).",
      sources: [
        "SCJP / OCPJP",
        "Karumanchi DSA",
        "LeetCode Screening",
        "TCS NQT",
        "GATE CS",
        "GeeksforGeeks"
      ]
    },
    {
      index: 6,
      slug: "strings",
      file: "data/06-strings.js",
      prefix: "st",
      name: "Strings",
      shortName: "Strings",
      targetCount: 150,
      mockWeight35: 3,
      accent: "#2dd4bf",
      description:
        "Java String immutability, String Constant Pool (SCP) and intern(), == vs .equals(), StringBuilder vs StringBuffer synchronization and capacity expansion, string methods (substring, indexOf), palindromes, anagrams, and pattern matching.",
      sources: [
        "SCJP / Herbert Schildt",
        "Head First Java",
        "HackerRank",
        "Wipro NLTH",
        "GeeksforGeeks",
        "InterviewBit"
      ]
    },
    {
      index: 7,
      slug: "functions",
      file: "data/07-functions.js",
      prefix: "fn",
      name: "Functions",
      shortName: "Functions",
      targetCount: 150,
      mockWeight35: 3,
      accent: "#fbbf24",
      description:
        "Java strictly pass-by-value semantics (primitives vs object references), method overloading resolution priority (widening vs boxing vs varargs), stack frames & activation records, recursion, static methods, and covariant return types.",
      sources: [
        "Java Language Specification",
        "SCJP",
        "Effective Java",
        "TCS NQT",
        "eLitmus",
        "CLRS"
      ]
    },
    {
      index: 8,
      slug: "oops",
      file: "data/08-oops.js",
      prefix: "oo",
      name: "OOPs",
      shortName: "OOPs",
      targetCount: 150,
      mockWeight35: 4,
      accent: "#818cf8",
      description:
        "Encapsulation, inheritance, method overriding rules and access visibility, dynamic method dispatch (runtime polymorphism), constructor chaining (super and this), abstract classes vs interfaces (default/static methods), final, and finally.",
      sources: [
        "Head First Java / SCJP",
        "Effective Java",
        "Accenture / Cognizant",
        "Infosys InfyTQ",
        "Sanfoundry",
        "InterviewBit"
      ]
    },
    {
      index: 9,
      slug: "basic-data-structures",
      file: "data/09-basic-data-structures.js",
      prefix: "ds",
      name: "Basic Data Structures",
      shortName: "Data Structures",
      targetCount: 150,
      mockWeight35: 4,
      accent: "#f87171",
      description:
        "Java Collections Framework (ArrayList, LinkedList, HashMap, HashSet, ArrayDeque, PriorityQueue), hashCode() and equals() contract, HashMap bucket treeification, linked lists, binary trees, BST invariants, heaps, and graph BFS/DFS.",
      sources: [
        "CLRS",
        "Karumanchi DSA",
        "Effective Java",
        "GATE CS",
        "CoCubes / AMCAT",
        "GeeksforGeeks"
      ]
    },
    {
      index: 10,
      slug: "sql",
      file: "data/10-sql.js",
      prefix: "sq",
      name: "SQL",
      shortName: "SQL",
      targetCount: 150,
      mockWeight35: 3,
      accent: "#60a5fa",
      description:
        "SELECT execution order, WHERE vs HAVING, INNER/LEFT/RIGHT/FULL/SELF/CROSS joins, 3-valued NULL logic (IS NULL, NOT IN trap), GROUP BY, correlated subqueries & EXISTS, window functions (RANK/DENSE_RANK/ROW_NUMBER), keys, ACID & 1NF-BCNF.",
      sources: [
        "Silberschatz & Korth",
        "Elmasri & Navathe",
        "Ben Forta SQL",
        "HackerRank SQL",
        "LeetCode Database",
        "Infosys / TCS / Accenture"
      ]
    },
    {
      index: 11,
      slug: "coding-problems",
      file: "data/11-coding-problems.js",
      prefix: "cp",
      name: "Coding Problems",
      shortName: "Coding Problems",
      targetCount: 150,
      mockWeight35: 3,
      accent: "#c084fc",
      description:
        "TNP coding problem logic in Java, optimal algorithm selection, time-space tradeoffs, edge cases, invariants & dry-run answers: two-sum/hashing, Dutch national flag, Boyer-Moore majority, binary search on answer, bit tricks, DP/greedy basics.",
      sources: [
        "LeetCode Easy-Medium",
        "HackerRank / CodeChef",
        "TCS CodeVita / NQT",
        "Infosys SP",
        "InterviewBit",
        "CLRS / Karumanchi"
      ]
    }
  ];

  root.TNP_TOPICS_META = TOPICS_META;
})(typeof window !== "undefined" ? window : globalThis);
