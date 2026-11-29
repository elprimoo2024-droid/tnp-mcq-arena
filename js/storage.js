(function (root) {
  const STORAGE_KEY = "tnp_mcq_arena_v1";

  function defaultData() {
    return {
      progress: {}, // { [questionId]: { isCorrect, attempts, lastTopicSlug, updatedAt } }
      bookmarks: {}, // { [questionId]: true }
      mockHistory: [], // [{ id, date, total, correct, answered, accuracy, durationSec }]
      preferences: {
        theme: "dark",
        instantReveal: true,
        shuffleQuestions: true,
        shuffleOptions: true,
        confirmBeforeLock: false
      }
    };
  }

  function loadStore() {
    try {
      if (typeof localStorage === "undefined") return defaultData();
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultData();
      const parsed = JSON.parse(raw);
      return {
        ...defaultData(),
        ...parsed,
        preferences: {
          ...defaultData().preferences,
          ...(parsed.preferences || {})
        }
      };
    } catch {
      return defaultData();
    }
  }

  function saveStore(data) {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors cleanly
    }
  }

  function recordQuestionAttempt(store, question, isCorrect) {
    const prev = store.progress[question.id];
    store.progress[question.id] = {
      isCorrect,
      attempts: (prev ? prev.attempts : 0) + 1,
      lastTopicSlug: question.topicSlug,
      updatedAt: Date.now()
    };
    saveStore(store);
  }

  function toggleBookmark(store, questionId) {
    if (store.bookmarks[questionId]) {
      delete store.bookmarks[questionId];
    } else {
      store.bookmarks[questionId] = true;
    }
    saveStore(store);
    return Boolean(store.bookmarks[questionId]);
  }

  function recordMockResult(store, summary, durationSec) {
    store.mockHistory.unshift({
      id: `mock-${Date.now()}`,
      date: new Date().toISOString(),
      total: summary.total,
      correct: summary.correct,
      answered: summary.answered,
      scorePct: summary.scorePct,
      durationSec
    });
    store.mockHistory = store.mockHistory.slice(0, 25);
    saveStore(store);
  }

  function resetAllProgress(store) {
    store.progress = {};
    store.bookmarks = {};
    store.mockHistory = [];
    saveStore(store);
  }

  root.TNP_STORAGE = {
    loadStore,
    saveStore,
    recordQuestionAttempt,
    toggleBookmark,
    recordMockResult,
    resetAllProgress
  };
})(typeof window !== "undefined" ? window : globalThis);
