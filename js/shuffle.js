(function (root) {
  const POSITIONAL_OPTION_PATTERNS = [
    /\ball\s+of\s+the\s+above\b/i,
    /\bnone\s+of\s+the\s+above\b/i,
    /\ball\s+the\s+above\b/i,
    /\bnone\s+the\s+above\b/i,
    /\bboth\s*\(?\s*[a-d1-4]\s*\)?\s+and\s+\(?\s*[a-d1-4]\s*\)?/i,
    /\bneither\s*\(?\s*[a-d1-4]\s*\)?\s+nor\s+\(?\s*[a-d1-4]\s*\)?/i,
    /\boption\s*[a-d]\b/i,
    /\boptions\s*[a-d]\s*(and|&|,)\s*[a-d]\b/i,
    /\bboth\s+above\b/i,
    /\babove\s+options?\b/i
  ];

  function createSeededRng(seed) {
    let state = (seed >>> 0) || 0x12345678;
    return function nextRandom() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleArray(items, rng = Math.random) {
    const arr = Array.isArray(items) ? items.slice() : Array.from(items);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function isShuffleUnsafeOption(text) {
    if (typeof text !== "string") return true;
    const trimmed = text.trim();
    if (!trimmed) return true;
    return POSITIONAL_OPTION_PATTERNS.some((re) => re.test(trimmed));
  }

  function prepareQuestionInstance(rawQuestion, rng = Math.random, shuffleOptions = true) {
    const optionCount = rawQuestion.options.length;
    const indices = Array.from({ length: optionCount }, (_, idx) => idx);
    const permutation = shuffleOptions ? shuffleArray(indices, rng) : indices;
    const displayOptions = permutation.map((origIdx) => rawQuestion.options[origIdx]);
    const correctDisplayIndex = permutation.indexOf(rawQuestion.correctIndex);

    return {
      ...rawQuestion,
      permutation,
      displayOptions,
      correctDisplayIndex,
      shuffleActive: shuffleOptions
    };
  }

  function reshuffleQuestionInstance(instance, rng = Math.random) {
    return prepareQuestionInstance(instance, rng, true);
  }

  root.TNP_SHUFFLE = {
    createSeededRng,
    shuffleArray,
    isShuffleUnsafeOption,
    prepareQuestionInstance,
    reshuffleQuestionInstance,
    POSITIONAL_OPTION_PATTERNS
  };
})(typeof window !== "undefined" ? window : globalThis);
