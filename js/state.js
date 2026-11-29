(function (root) {
  function getAllQuestions() {
    const bank = root.TNP_BANK || {};
    const metaList = root.TNP_TOPICS_META || [];
    const out = [];
    for (const m of metaList) {
      const list = bank[m.slug];
      if (Array.isArray(list)) {
        for (const q of list) out.push(q);
      }
    }
    return out;
  }

  function filterQuestions(questions, filters = {}) {
    const {
      topicSlug = "all",
      difficulty = "all",
      language = "all",
      questionType = "all",
      patternQuery = "",
      searchQuery = "",
      ids = null
    } = filters;

    const pQuery = patternQuery.trim().toLowerCase();
    const sQuery = searchQuery.trim().toLowerCase();
    const idSet = ids ? new Set(ids) : null;

    return questions.filter((q) => {
      if (idSet && !idSet.has(q.id)) return false;
      if (topicSlug !== "all" && q.topicSlug !== topicSlug) return false;
      if (difficulty !== "all" && q.difficulty !== difficulty) return false;
      if (language !== "all" && q.language !== language) return false;
      if (questionType !== "all" && q.questionType !== questionType) return false;
      if (pQuery && !q.pattern.toLowerCase().includes(pQuery)) return false;
      if (sQuery) {
        const haystack = `${q.id} ${q.topic} ${q.subtopic} ${q.pattern} ${q.question} ${q.code || ""} ${q.explanation}`.toLowerCase();
        if (!haystack.includes(sQuery)) return false;
      }
      return true;
    });
  }

  function createSession(options = {}) {
    const {
      mode = "topic", // 'topic' | 'mock35' | 'custom' | 'wrong' | 'bookmarks'
      title = "Practice Session",
      filters = {},
      count = null,
      shuffleQuestions = true,
      shuffleOptions = true,
      revealMode = "instant", // 'instant' | 'exam'
      timedSeconds = 0,
      seed = null,
      progressMap = {}
    } = options;

    const shuffleApi = root.TNP_SHUFFLE;
    const rng =
      typeof seed === "number"
        ? shuffleApi.createSeededRng(seed)
        : Math.random;

    const bank = root.TNP_BANK || {};
    const metaList = root.TNP_TOPICS_META || [];
    let selected = [];

    if (mode === "mock35") {
      for (const m of metaList) {
        const pool = Array.isArray(bank[m.slug]) ? bank[m.slug] : [];
        const filteredPool = filterQuestions(pool, {
          ...filters,
          topicSlug: m.slug
        });
        const sourcePool = filteredPool.length >= m.mockWeight35 ? filteredPool : pool;
        const picked = shuffleApi.shuffleArray(sourcePool, rng).slice(0, m.mockWeight35);
        selected.push(...picked);
      }
      if (shuffleQuestions) {
        selected = shuffleApi.shuffleArray(selected, rng);
      }
    } else {
      const all = getAllQuestions();
      let pool = filterQuestions(all, filters);
      if (filters.unattemptedOnly) {
        pool = pool.filter((q) => !progressMap[q.id]);
      }
      if (shuffleQuestions) {
        pool = shuffleApi.shuffleArray(pool, rng);
      }
      if (typeof count === "number" && count > 0) {
        pool = pool.slice(0, count);
      }
      selected = pool;
    }

    const instances = selected.map((raw) =>
      shuffleApi.prepareQuestionInstance(raw, rng, shuffleOptions)
    );

    const answers = {};
    return {
      id: `sess-${Date.now()}-${Math.floor(rng() * 100000)}`,
      mode,
      title,
      revealMode,
      shuffleQuestions,
      shuffleOptions,
      timedSeconds,
      startedAt: Date.now(),
      submittedAt: null,
      currentIndex: 0,
      questions: instances,
      answers
    };
  }

  function submitAnswer(session, questionId, selectedDisplayIndex) {
    const q = session.questions.find((item) => item.id === questionId);
    if (!q) {
      throw new Error(`Question ${questionId} not found in session.`);
    }
    const isCorrect = selectedDisplayIndex === q.correctDisplayIndex;
    const record = {
      questionId,
      selectedDisplayIndex,
      selectedOriginalIndex: q.permutation[selectedDisplayIndex],
      correctDisplayIndex: q.correctDisplayIndex,
      correctOriginalIndex: q.correctIndex,
      isCorrect,
      answeredAt: Date.now()
    };
    session.answers[questionId] = record;
    return record;
  }

  function clearAnswerAndReshuffle(session, questionId) {
    const idx = session.questions.findIndex((item) => item.id === questionId);
    if (idx === -1) return null;
    delete session.answers[questionId];
    const updated = root.TNP_SHUFFLE.reshuffleQuestionInstance(
      session.questions[idx],
      Math.random
    );
    session.questions[idx] = updated;
    return updated;
  }

  function summarizeSession(session) {
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    const byTopic = {};

    for (const q of session.questions) {
      if (!byTopic[q.topicSlug]) {
        byTopic[q.topicSlug] = {
          topicSlug: q.topicSlug,
          topic: q.topic,
          total: 0,
          answered: 0,
          correct: 0,
          wrong: 0
        };
      }
      byTopic[q.topicSlug].total++;

      const ans = session.answers[q.id];
      if (ans) {
        answered++;
        byTopic[q.topicSlug].answered++;
        if (ans.isCorrect) {
          correct++;
          byTopic[q.topicSlug].correct++;
        } else {
          wrong++;
          byTopic[q.topicSlug].wrong++;
        }
      }
    }

    const total = session.questions.length;
    const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;

    return {
      total,
      answered,
      unanswered: total - answered,
      correct,
      wrong,
      accuracy,
      scorePct,
      byTopic: Object.values(byTopic)
    };
  }

  root.TNP_ENGINE = {
    getAllQuestions,
    filterQuestions,
    createSession,
    submitAnswer,
    clearAnswerAndReshuffle,
    summarizeSession
  };
})(typeof window !== "undefined" ? window : globalThis);
