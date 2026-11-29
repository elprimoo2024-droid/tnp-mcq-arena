(function (root) {
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const KEYWORDS_BY_LANG = {
    sql: new Set([
      "SELECT", "FROM", "WHERE", "JOIN", "INNER", "LEFT", "RIGHT", "FULL", "OUTER", "CROSS",
      "ON", "GROUP", "BY", "HAVING", "ORDER", "ASC", "DESC", "LIMIT", "OFFSET", "DISTINCT",
      "AS", "AND", "OR", "NOT", "IN", "EXISTS", "BETWEEN", "LIKE", "IS", "NULL", "COUNT",
      "SUM", "AVG", "MIN", "MAX", "UNION", "ALL", "INTERSECT", "EXCEPT", "INSERT", "INTO",
      "VALUES", "UPDATE", "SET", "DELETE", "CREATE", "TABLE", "ALTER", "DROP", "PRIMARY",
      "KEY", "FOREIGN", "REFERENCES", "UNIQUE", "CHECK", "DEFAULT", "INDEX", "VIEW",
      "OVER", "PARTITION", "RANK", "DENSE_RANK", "ROW_NUMBER", "CASE", "WHEN", "THEN",
      "ELSE", "END", "COALESCE", "NULLIF", "WITH", "RECURSIVE", "TRUNCATE", "COMMIT", "ROLLBACK"
    ]),
    common: new Set([
      "int", "char", "float", "double", "void", "long", "short", "unsigned", "signed",
      "const", "static", "extern", "register", "volatile", "struct", "union", "enum",
      "typedef", "sizeof", "return", "if", "else", "switch", "case", "default", "for",
      "while", "do", "break", "continue", "goto", "class", "public", "private",
      "protected", "virtual", "override", "final", "abstract", "interface", "implements",
      "extends", "super", "this", "new", "delete", "try", "catch", "finally", "throw",
      "throws", "boolean", "bool", "byte", "String", "def", "lambda", "yield", "import",
      "from", "as", "pass", "elif", "None", "True", "False", "true", "false", "null",
      "nullptr", "NULL", "PRINT", "FOR", "TO", "STEP", "IF", "THEN", "ELSE", "END",
      "WHILE", "DO", "RETURN", "FUNCTION", "INTEGER", "SET", "AND", "OR", "NOT", "in",
      "is", "range", "len", "print", "printf", "scanf", "cout", "cin", "System", "out",
      "println", "using", "namespace", "template", "typename", "auto", "let", "var",
      "async", "await", "with", "global", "nonlocal", "self"
    ])
  };

  function highlightLine(line, language) {
    const lang = (language || "").toLowerCase();
    const isSql = lang === "sql";
    const kwSet = isSql ? KEYWORDS_BY_LANG.sql : KEYWORDS_BY_LANG.common;

    // Split out single-line comments first
    let commentMarker = null;
    if (isSql) commentMarker = "--";
    else if (lang === "python") commentMarker = "#";
    else commentMarker = "//";

    // Handle C preprocessor lines cleanly
    if (!isSql && /^\s*#/.test(line) && lang !== "python") {
      return `<span class="tok-pre">${escapeHtml(line)}</span>`;
    }

    let codePart = line;
    let commentPart = "";
    if (commentMarker) {
      let inStr = false;
      let quoteChar = "";
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (inStr) {
          if (ch === "\\" && i + 1 < line.length) {
            i++;
          } else if (ch === quoteChar) {
            inStr = false;
          }
        } else {
          if (ch === '"' || ch === "'") {
            inStr = true;
            quoteChar = ch;
          } else if (line.startsWith(commentMarker, i)) {
            codePart = line.slice(0, i);
            commentPart = line.slice(i);
            break;
          }
        }
      }
    }

    // Tokenize strings, numbers, identifiers/keywords
    const tokenRegex = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b0[xXbB][0-9a-fA-F]+\b|\b\d+(?:\.\d+)?(?:[uUlLfF]+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
    let out = "";
    let lastIdx = 0;
    let match;

    while ((match = tokenRegex.exec(codePart)) !== null) {
      if (match.index > lastIdx) {
        out += escapeHtml(codePart.slice(lastIdx, match.index));
      }
      const tok = match[0];
      if (tok[0] === '"' || tok[0] === "'") {
        out += `<span class="tok-str">${escapeHtml(tok)}</span>`;
      } else if (/^\d/.test(tok)) {
        out += `<span class="tok-num">${escapeHtml(tok)}</span>`;
      } else if (isSql ? kwSet.has(tok.toUpperCase()) : kwSet.has(tok)) {
        out += `<span class="tok-kw">${escapeHtml(tok)}</span>`;
      } else {
        out += escapeHtml(tok);
      }
      lastIdx = tokenRegex.lastIndex;
    }

    if (lastIdx < codePart.length) {
      out += escapeHtml(codePart.slice(lastIdx));
    }
    if (commentPart) {
      out += `<span class="tok-com">${escapeHtml(commentPart)}</span>`;
    }
    return out;
  }

  function renderCodeHtml(code, language) {
    if (!code) return "";
    const lines = code.replace(/\r\n/g, "\n").split("\n");
    return lines
      .map((line, i) => {
        const htmlLine = highlightLine(line, language) || " ";
        return `<div class="code-line"><span class="line-no">${i + 1}</span><span class="line-src">${htmlLine}</span></div>`;
      })
      .join("");
  }

  root.TNP_HIGHLIGHTER = {
    renderCodeHtml,
    escapeHtml
  };
})(typeof window !== "undefined" ? window : globalThis);
