(function (root) {
  const TOPICS = root.TNP_TOPICS_META || [];
  const ENGINE = root.TNP_ENGINE;
  const STORAGE = root.TNP_STORAGE;
  const HIGHLIGHTER = root.TNP_HIGHLIGHTER;

  const LETTERS = ["A", "B", "C", "D"];

  let store = STORAGE.loadStore();
  let currentSession = null;
  let pendingSelectedDisplayIdx = null;
  let timerHandle = null;
  let remainingSeconds = 0;
  let currentViewMode = store.preferences.viewMode || "feed";

  const el = (id) => document.getElementById(id);

  function formatInlineCode(text) {
    const escaped = HIGHLIGHTER.escapeHtml(String(text || ""));
    return escaped.replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    store.preferences.theme = theme;
    STORAGE.saveStore(store);
    el("btnThemeToggle").textContent = theme === "dark" ? "Light Theme" : "Dark Theme";
  }

  function showView(viewId) {
    ["dashboardView", "quizView", "summaryView"].forEach((id) => {
      el(id).classList.toggle("hidden", id !== viewId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  function computeGlobalStats() {
    const all = ENGINE.getAllQuestions();
    const total = all.length;
    let solved = 0;
    let correct = 0;
    const wrongIds = [];

    for (const q of all) {
      const rec = store.progress[q.id];
      if (rec) {
        solved++;
        if (rec.isCorrect) correct++;
        else wrongIds.push(q.id);
      }
    }
    const bookmarkIds = Object.keys(store.bookmarks).filter((id) =>
      all.some((q) => q.id === id)
    );
    const accuracy = solved > 0 ? Math.round((correct / solved) * 100) : 0;
    return { total, solved, correct, accuracy, wrongIds, bookmarkIds };
  }

  function getCurrentFilters() {
    return {
      topicSlug: el("filterTopic").value,
      difficulty: el("filterDifficulty").value,
      language: el("filterLanguage").value,
      questionType: el("filterType").value,
      patternQuery: el("filterPattern").value,
      searchQuery: el("filterSearch").value,
      unattemptedOnly: el("optUnattemptedOnly").checked
    };
  }

  function updateFilterPreview() {
    const filters = getCurrentFilters();
    const all = ENGINE.getAllQuestions();
    let matched = ENGINE.filterQuestions(all, filters);
    if (filters.unattemptedOnly) {
      matched = matched.filter((q) => !store.progress[q.id]);
    }
    el("filterMatchCount").textContent = `${matched.length} matching question${matched.length === 1 ? "" : "s"}`;
    el("btnLaunchFiltered").disabled = matched.length === 0;
  }

  function renderHeaderAndMetrics() {
    const stats = computeGlobalStats();
    el("brandSub").textContent = `${stats.total.toLocaleString()} MCQs · ${TOPICS.length} Topics · TNP Screening`;
    el("headerSolvedPill").innerHTML = `Solved: <strong>${stats.solved} / ${stats.total}</strong>`;
    el("headerAccPill").innerHTML = `Accuracy: <strong>${stats.accuracy}%</strong>`;
    el("wrongCountBadge").textContent = String(stats.wrongIds.length);
    el("bookmarkCountBadge").textContent = String(stats.bookmarkIds.length);

    el("metricTotalQs").textContent = stats.total.toLocaleString();
    el("metricSolvedQs").textContent = String(stats.solved);
    el("metricAccuracy").textContent = `${stats.accuracy}%`;
    el("metricMocksCount").textContent = String(store.mockHistory.length);
  }

  function renderTopicsGrid() {
    const grid = el("topicsGrid");
    const bank = root.TNP_BANK || {};
    grid.innerHTML = "";

    for (const meta of TOPICS) {
      const list = Array.isArray(bank[meta.slug]) ? bank[meta.slug] : [];
      let solved = 0;
      let correct = 0;
      for (const q of list) {
        const rec = store.progress[q.id];
        if (rec) {
          solved++;
          if (rec.isCorrect) correct++;
        }
      }
      const pct = list.length > 0 ? Math.round((solved / list.length) * 100) : 0;
      const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;

      const card = document.createElement("article");
      card.className = "topic-card";
      card.style.setProperty("--topic-accent", meta.accent);

      card.innerHTML = `
        <div class="topic-top">
          <div>
            <span class="topic-num">Topic ${String(meta.index).padStart(2, "0")} · ${meta.mockWeight35} Qs in 35-Mock</span>
            <h3>${HIGHLIGHTER.escapeHtml(meta.name)}</h3>
          </div>
          <span class="topic-count-badge">${list.length} Qs</span>
        </div>
        <p class="topic-desc">${HIGHLIGHTER.escapeHtml(meta.description)}</p>
        <div class="topic-sources">
          ${meta.sources.map((s) => `<span class="chip">${HIGHLIGHTER.escapeHtml(s)}</span>`).join("")}
        </div>
        <div class="progress-row">
          <div class="progress-meta">
            <span>${solved} / ${list.length} attempted (${pct}%)</span>
            <span>${solved > 0 ? `${acc}% accuracy` : "Not started"}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${pct}%"></div>
          </div>
        </div>
        <div class="topic-actions">
          <button class="btn btn-primary btn-sm" data-launch-topic="${meta.slug}" data-diff="all" data-shuf="1" ${list.length === 0 ? "disabled" : ""}>
            Practice All ${list.length} (Shuffled)
          </button>
          <button class="btn btn-sm" data-launch-topic="${meta.slug}" data-diff="all" data-shuf="0" ${list.length === 0 ? "disabled" : ""}>
            1–${list.length} Order
          </button>
          <button class="btn btn-sm" data-launch-topic="${meta.slug}" data-diff="Easy" data-shuf="1" ${list.length === 0 ? "disabled" : ""}>Easy</button>
          <button class="btn btn-sm" data-launch-topic="${meta.slug}" data-diff="Medium" data-shuf="1" ${list.length === 0 ? "disabled" : ""}>Medium</button>
          <button class="btn btn-sm" data-launch-topic="${meta.slug}" data-diff="Hard" data-shuf="1" ${list.length === 0 ? "disabled" : ""}>Hard</button>
        </div>
      `;
      grid.appendChild(card);
    }

    grid.querySelectorAll("[data-launch-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slug = btn.getAttribute("data-launch-topic");
        const diff = btn.getAttribute("data-diff");
        const shufQ = btn.getAttribute("data-shuf") === "1";
        const meta = TOPICS.find((t) => t.slug === slug);
        startQuizSession({
          mode: "topic",
          title: `${meta.name}${diff !== "all" ? ` (${diff})` : ""}`,
          filters: { topicSlug: slug, difficulty: diff },
          shuffleQuestions: shufQ,
          shuffleOptions: el("optShuffleOptions").checked,
          revealMode: el("optInstantReveal").checked ? "instant" : "confirm",
          timedSeconds: 0
        });
      });
    });
  }

  function renderMockHistory() {
    const panel = el("mockHistoryPanel");
    const tbody = el("mockHistoryBody");
    if (!store.mockHistory.length) {
      panel.classList.add("hidden");
      return;
    }
    panel.classList.remove("hidden");
    tbody.innerHTML = store.mockHistory
      .map((item) => {
        const d = new Date(item.date).toLocaleString();
        const acc = item.answered > 0 ? Math.round((item.correct / item.answered) * 100) : 0;
        return `
          <tr>
            <td>${HIGHLIGHTER.escapeHtml(d)}</td>
            <td><strong>${item.correct} / ${item.total}</strong> (${item.scorePct}%)</td>
            <td>${acc}% (${item.answered} answered)</td>
            <td>${formatDuration(item.durationSec)}</td>
          </tr>
        `;
      })
      .join("");
  }

  function renderDashboard() {
    stopTimer();
    renderHeaderAndMetrics();
    renderTopicsGrid();
    renderMockHistory();
    updateFilterPreview();
    showView("dashboardView");
  }

  function startQuizSession(config) {
    stopTimer();
    pendingSelectedDisplayIdx = null;
    const session = ENGINE.createSession({
      ...config,
      progressMap: store.progress
    });
    if (!session.questions.length) {
      alert("No questions matched the selected filters.");
      return;
    }
    currentSession = session;

    el("quizSessionTitle").textContent = session.title;
    if (session.timedSeconds > 0) {
      remainingSeconds = session.timedSeconds;
      el("quizTimerPill").classList.remove("hidden");
      updateTimerUi();
      timerHandle = setInterval(() => {
        remainingSeconds--;
        updateTimerUi();
        if (remainingSeconds <= 0) {
          stopTimer();
          finishCurrentSession();
        }
      }, 1000);
    } else {
      el("quizTimerPill").classList.add("hidden");
    }

    showView("quizView");
    renderCurrentQuestion();
  }

  function updateTimerUi() {
    el("quizTimerPill").innerHTML = `Time: <strong>${formatDuration(remainingSeconds)}</strong>`;
  }

  function updateQuizHeaderAndPalette() {
    if (!currentSession) return;
    const idx = currentSession.currentIndex;
    const total = currentSession.questions.length;
    const summary = ENGINE.summarizeSession(currentSession);
    const isExam = currentSession.revealMode === "exam" && !currentSession.submittedAt;

    el("quizSessionMeta").textContent =
      currentViewMode === "feed"
        ? `Vertical Scrolling Feed · ${total} Java MCQs · ${
            isExam
              ? "Exam Mode (Submit to Grade)"
              : "Instant Reveal & Explanation"
          }`
        : `Question ${idx + 1} of ${total} · ${
            isExam
              ? "Timed Exam (Reveal on Submit)"
              : currentSession.revealMode === "instant"
              ? "Instant Reveal & Explain"
              : "Confirm Before Reveal"
          }`;

    if (isExam) {
      el("quizScorePill").innerHTML = `Answered: <strong>${summary.answered} / ${total}</strong>`;
    } else {
      el("quizScorePill").innerHTML = `Score: <strong>${summary.correct} / ${summary.answered}</strong>`;
    }

    const toggleBtn = el("btnToggleViewMode");
    if (toggleBtn) {
      toggleBtn.textContent = currentViewMode === "feed" ? "📜 Vertical Feed" : "📄 Single Card";
      toggleBtn.title =
        currentViewMode === "feed"
          ? "Switch to single card view"
          : "Switch to vertical scrolling feed view";
    }

    const q = currentSession.questions[idx];
    const isSaved = Boolean(store.bookmarks[q.id]);
    const bmBtn = el("btnBookmarkQ");
    if (bmBtn) {
      bmBtn.textContent = isSaved ? "Saved ★" : "Bookmark ☆";
    }

    el("paletteCounter").textContent = `${summary.answered} / ${total}`;
    const pal = el("paletteGrid");
    pal.innerHTML = "";
    currentSession.questions.forEach((item, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pal-btn";
      btn.textContent = String(i + 1);
      btn.title = `Question ${i + 1}: ${item.subtopic} (${item.difficulty})`;
      if (i === idx) btn.classList.add("current");
      if (store.bookmarks[item.id]) btn.classList.add("bookmarked");
      const ans = currentSession.answers[item.id];
      if (ans) {
        if (isExam) btn.classList.add("answered");
        else btn.classList.add(ans.isCorrect ? "correct" : "wrong");
      }
      btn.addEventListener("click", () => {
        pendingSelectedDisplayIdx = null;
        currentSession.currentIndex = i;
        if (currentViewMode === "feed") {
          const cardEl = document.getElementById("qcard-" + i);
          if (cardEl) {
            cardEl.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          pal.querySelectorAll(".pal-btn").forEach((b, bIdx) => {
            b.classList.toggle("current", bIdx === i);
          });
        } else {
          renderCurrentQuestion();
        }
      });
      pal.appendChild(btn);
    });
  }

  function handleOptionAction(displayIdx) {
    const q = currentSession.questions[currentSession.currentIndex];
    const existing = currentSession.answers[q.id];
    const isExam = currentSession.revealMode === "exam" && !currentSession.submittedAt;

    if (existing && !isExam) return;

    if (isExam) {
      ENGINE.submitAnswer(currentSession, q.id, displayIdx);
      renderCurrentQuestion();
      return;
    }

    if (currentSession.revealMode === "instant") {
      const rec = ENGINE.submitAnswer(currentSession, q.id, displayIdx);
      STORAGE.recordQuestionAttempt(store, q, rec.isCorrect);
      renderHeaderAndMetrics();
      renderCurrentQuestion();
    } else {
      pendingSelectedDisplayIdx = displayIdx;
      renderCurrentQuestion();
    }
  }

  function lockPendingAnswer() {
    if (pendingSelectedDisplayIdx === null) return;
    const q = currentSession.questions[currentSession.currentIndex];
    const rec = ENGINE.submitAnswer(currentSession, q.id, pendingSelectedDisplayIdx);
    pendingSelectedDisplayIdx = null;
    STORAGE.recordQuestionAttempt(store, q, rec.isCorrect);
    renderHeaderAndMetrics();
    renderCurrentQuestion();
  }

  function buildQuestionCardHtml(q, idx, total, isFeedMode) {
    const ans = currentSession.answers[q.id];
    const isExam = currentSession.revealMode === "exam" && !currentSession.submittedAt;
    const showReveal = Boolean(ans) && !isExam;
    const isSaved = Boolean(store.bookmarks[q.id]);

    const diffClass =
      q.difficulty === "Easy"
        ? "badge-easy"
        : q.difficulty === "Hard"
        ? "badge-hard"
        : "badge-medium";

    const codeHtml = q.code
      ? `
        <div class="code-wrap">
          <div class="code-head">
            <span>${HIGHLIGHTER.escapeHtml(q.language)} Snippet · ${HIGHLIGHTER.escapeHtml(q.id.toUpperCase())}</span>
            <button type="button" class="code-copy-btn" data-copy-idx="${idx}">Copy Code</button>
          </div>
          <div class="code-body">${HIGHLIGHTER.renderCodeHtml(q.code, q.language)}</div>
        </div>
      `
      : "";

    const optionsHtml = q.displayOptions
      .map((optText, dIdx) => {
        let cls = "option-btn";
        let statusText = "";
        if (showReveal) {
          if (dIdx === q.correctDisplayIndex) {
            cls += " correct";
            statusText = "✓ Correct";
          } else if (dIdx === ans.selectedDisplayIndex) {
            cls += " wrong";
            statusText = "✗ Your Choice";
          }
        } else if (isExam && ans && ans.selectedDisplayIndex === dIdx) {
          cls += " selected";
          statusText = "Selected";
        } else if (!ans && !isFeedMode && pendingSelectedDisplayIdx === dIdx) {
          cls += " selected";
          statusText = "Ready";
        }

        const disabled = showReveal ? "disabled" : "";
        return `
          <button type="button" class="${cls}" data-q-idx="${idx}" data-opt-idx="${dIdx}" ${disabled}>
            <span class="option-key">${LETTERS[dIdx]}</span>
            <span class="option-text">${formatInlineCode(optText)}</span>
            <span class="option-status">${statusText}</span>
          </button>
        `;
      })
      .join("");

    const origLetter = LETTERS[q.correctIndex];
    const dispLetter = LETTERS[q.correctDisplayIndex];
    const shuffleNote = q.shuffleActive
      ? `Fisher-Yates shuffled (slot ${origLetter} → ${dispLetter})`
      : `Canonical order (${dispLetter})`;

    const explanationHtml = showReveal
      ? `
        <div class="explanation-box">
          <div class="exp-banner ${ans.isCorrect ? "is-correct" : "is-wrong"}">
            <span>${
              ans.isCorrect
                ? `✓ Correct! Option ${dispLetter} is the right answer.`
                : `✗ Incorrect — You chose Option ${LETTERS[ans.selectedDisplayIndex]}, correct answer is Option ${dispLetter}.`
            }</span>
            <button type="button" class="btn btn-sm retry-btn" data-retry-idx="${idx}">
              Retry Reshuffled
            </button>
          </div>
          <div class="exp-content">
            <div class="exp-heading">Why This Is The Answer</div>
            <p class="exp-body">${formatInlineCode(q.explanation)}</p>
            <div class="takeaway-box">
              <strong>TNP Takeaway:</strong> ${formatInlineCode(q.takeaway)}
            </div>
            <div class="shuffle-trace">
              <span>${HIGHLIGHTER.escapeHtml(shuffleNote)}</span>
              <span>Source: ${HIGHLIGHTER.escapeHtml(q.pattern)}</span>
            </div>
          </div>
        </div>
      `
      : "";

    const confirmBarHtml =
      !ans && !isFeedMode && currentSession.revealMode === "confirm"
        ? `
          <div class="confirm-bar">
            <span class="brand-sub">${
              pendingSelectedDisplayIdx !== null
                ? `Selected Option ${LETTERS[pendingSelectedDisplayIdx]} — click Reveal to check`
                : "Select an option to enable checking"
            }</span>
            <button type="button" class="btn btn-primary" id="btnConfirmAnswer" ${
              pendingSelectedDisplayIdx === null ? "disabled" : ""
            }>
              Give Answer &amp; Reveal Explanation
            </button>
          </div>
        `
        : "";

    const feedHeaderHtml = isFeedMode
      ? `
        <div class="feed-q-head">
          <div class="feed-q-title">
            <span class="feed-q-num">Q${idx + 1} of ${total}</span>
            <span>${HIGHLIGHTER.escapeHtml(q.subtopic)}</span>
          </div>
          <button type="button" class="feed-bm-btn ${isSaved ? "is-saved" : ""}" data-bm-idx="${idx}">
            ${isSaved ? "Saved ★" : "Bookmark ☆"}
          </button>
        </div>
      `
      : "";

    const singleCardFooterHtml = !isFeedMode
      ? `
        <div class="q-footer-nav">
          <div class="hero-actions">
            <button type="button" class="btn btn-sm" id="btnPrevQ" ${idx === 0 ? "disabled" : ""}>
              ← Previous
            </button>
            <button type="button" class="btn btn-sm btn-primary" id="btnNextQ">
              ${idx + 1 < total ? "Next Question →" : "Finish & View Summary →"}
            </button>
          </div>
          <span class="brand-sub">ID: ${HIGHLIGHTER.escapeHtml(q.id.toUpperCase())}</span>
        </div>
      `
      : `
        <div style="display: flex; justify-content: flex-end; margin-top: 0.75rem;">
          <span class="brand-sub" style="font-size: 0.75rem;">ID: ${HIGHLIGHTER.escapeHtml(q.id.toUpperCase())}</span>
        </div>
      `;

    return `
      <article class="question-card" id="qcard-${idx}" data-q-idx="${idx}">
        ${feedHeaderHtml}
        <div class="q-meta-row">
          <div class="q-badges">
            <span class="badge badge-accent">${HIGHLIGHTER.escapeHtml(q.topic)}</span>
            <span class="badge">${HIGHLIGHTER.escapeHtml(q.subtopic)}</span>
            <span class="badge ${diffClass}">${HIGHLIGHTER.escapeHtml(q.difficulty)}</span>
            <span class="badge" style="color: var(--primary); font-weight: 800;">${HIGHLIGHTER.escapeHtml(q.language)}</span>
            <span class="badge">${HIGHLIGHTER.escapeHtml(q.questionType)}</span>
          </div>
          <span class="chip">${HIGHLIGHTER.escapeHtml(q.pattern)}</span>
        </div>

        <p class="q-text">${formatInlineCode(q.question)}</p>
        ${codeHtml}

        <div class="options-list">
          ${optionsHtml}
        </div>

        ${confirmBarHtml}
        ${explanationHtml}
        ${singleCardFooterHtml}
      </article>
    `;
  }

  function handleFeedOptionClick(qIdx, optIdx) {
    const q = currentSession.questions[qIdx];
    const existing = currentSession.answers[q.id];
    const isExam = currentSession.revealMode === "exam" && !currentSession.submittedAt;

    if (existing && !isExam) return;

    const rec = ENGINE.submitAnswer(currentSession, q.id, optIdx);
    if (!isExam) {
      STORAGE.recordQuestionAttempt(store, q, rec.isCorrect);
    }
    renderHeaderAndMetrics();
    updateSingleFeedCard(qIdx);
    updateQuizHeaderAndPalette();
  }

  function attachFeedEventListeners(container) {
    container.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qIdx = Number(btn.getAttribute("data-q-idx"));
        const optIdx = Number(btn.getAttribute("data-opt-idx"));
        handleFeedOptionClick(qIdx, optIdx);
      });
    });

    container.querySelectorAll(".feed-bm-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qIdx = Number(btn.getAttribute("data-bm-idx"));
        const q = currentSession.questions[qIdx];
        STORAGE.toggleBookmark(store, q.id);
        const isSaved = Boolean(store.bookmarks[q.id]);
        btn.classList.toggle("is-saved", isSaved);
        btn.textContent = isSaved ? "Saved ★" : "Bookmark ☆";
        renderHeaderAndMetrics();
        updateQuizHeaderAndPalette();
      });
    });

    container.querySelectorAll(".retry-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qIdx = Number(btn.getAttribute("data-retry-idx"));
        const q = currentSession.questions[qIdx];
        ENGINE.clearAnswerAndReshuffle(currentSession, q.id);
        updateSingleFeedCard(qIdx);
        updateQuizHeaderAndPalette();
      });
    });

    container.querySelectorAll(".code-copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const qIdx = Number(btn.getAttribute("data-copy-idx"));
        const q = currentSession.questions[qIdx];
        try {
          await navigator.clipboard.writeText(q.code);
          btn.textContent = "Copied!";
          setTimeout(() => {
            btn.textContent = "Copy Code";
          }, 1200);
        } catch {
          btn.textContent = "Copy failed";
        }
      });
    });
  }

  function updateSingleFeedCard(qIdx) {
    const total = currentSession.questions.length;
    const q = currentSession.questions[qIdx];
    const oldCard = document.getElementById("qcard-" + qIdx);
    if (!oldCard) return;

    const temp = document.createElement("div");
    temp.innerHTML = buildQuestionCardHtml(q, qIdx, total, true);
    const newCard = temp.firstElementChild;
    oldCard.replaceWith(newCard);
    attachFeedEventListeners(newCard);
  }

  function renderVerticalFeed() {
    const feedEl = el("questionsFeed");
    const total = currentSession.questions.length;
    feedEl.innerHTML = currentSession.questions
      .map((q, i) => buildQuestionCardHtml(q, i, total, true))
      .join("");
    attachFeedEventListeners(feedEl);
  }

  function renderSingleQuestion() {
    const idx = currentSession.currentIndex;
    const total = currentSession.questions.length;
    const q = currentSession.questions[idx];

    const card = el("questionCard");
    card.outerHTML = buildQuestionCardHtml(q, idx, total, false);

    const newCard = el("questionCard") || document.getElementById("qcard-" + idx);
    if (!newCard) return;
    newCard.id = "questionCard";

    newCard.querySelectorAll("[data-opt-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        handleOptionAction(Number(btn.getAttribute("data-opt-idx")));
      });
    });

    const copyBtn = newCard.querySelector(".code-copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(q.code);
          copyBtn.textContent = "Copied!";
          setTimeout(() => {
            copyBtn.textContent = "Copy Code";
          }, 1200);
        } catch {
          copyBtn.textContent = "Copy failed";
        }
      });
    }

    const confirmBtn = el("btnConfirmAnswer");
    if (confirmBtn) confirmBtn.addEventListener("click", lockPendingAnswer);

    const retryBtn = newCard.querySelector(".retry-btn");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        ENGINE.clearAnswerAndReshuffle(currentSession, q.id);
        pendingSelectedDisplayIdx = null;
        renderCurrentQuestion();
      });
    }

    const prevBtn = el("btnPrevQ");
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (currentSession.currentIndex > 0) {
          pendingSelectedDisplayIdx = null;
          currentSession.currentIndex--;
          renderCurrentQuestion();
        }
      });
    }

    const nextBtn = el("btnNextQ");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (currentSession.currentIndex + 1 < currentSession.questions.length) {
          pendingSelectedDisplayIdx = null;
          currentSession.currentIndex++;
          renderCurrentQuestion();
        } else {
          finishCurrentSession();
        }
      });
    }
  }

  function renderCurrentQuestion() {
    updateQuizHeaderAndPalette();
    const feedEl = el("questionsFeed");
    const singleWrap = el("singleCardWrapper");

    if (currentViewMode === "feed") {
      feedEl.classList.remove("hidden");
      singleWrap.classList.add("hidden");
      renderVerticalFeed();
    } else {
      feedEl.classList.add("hidden");
      singleWrap.classList.remove("hidden");
      renderSingleQuestion();
    }
  }

  function finishCurrentSession() {
    stopTimer();
    currentSession.submittedAt = Date.now();
    const durationSec = Math.round((currentSession.submittedAt - currentSession.startedAt) / 1000);

    // Record exam-mode answers into global progress store
    if (currentSession.revealMode === "exam") {
      for (const q of currentSession.questions) {
        const ans = currentSession.answers[q.id];
        if (ans) {
          STORAGE.recordQuestionAttempt(store, q, ans.isCorrect);
        }
      }
    }

    const summary = ENGINE.summarizeSession(currentSession);
    if (currentSession.mode === "mock35") {
      STORAGE.recordMockResult(store, summary, durationSec);
    }
    renderHeaderAndMetrics();
    renderSummaryView(summary, durationSec);
    showView("summaryView");
  }

  function renderSummaryView(summary, durationSec) {
    const view = el("summaryView");
    const wrongQuestions = currentSession.questions.filter((q) => {
      const a = currentSession.answers[q.id];
      return a && !a.isCorrect;
    });

    const rowsHtml = summary.byTopic
      .map((row) => {
        const acc = row.answered > 0 ? Math.round((row.correct / row.answered) * 100) : 0;
        return `
          <tr>
            <td><strong>${HIGHLIGHTER.escapeHtml(row.topic)}</strong></td>
            <td>${row.total}</td>
            <td>${row.answered}</td>
            <td style="color: var(--green)">${row.correct}</td>
            <td style="color: var(--red)">${row.wrong}</td>
            <td><strong>${acc}%</strong></td>
          </tr>
        `;
      })
      .join("");

    const reviewHtml = currentSession.questions
      .map((q, idx) => {
        const ans = currentSession.answers[q.id];
        const statusBadge = !ans
          ? `<span class="badge">Unanswered</span>`
          : ans.isCorrect
          ? `<span class="badge badge-easy">✓ Correct (${LETTERS[ans.selectedDisplayIndex]})</span>`
          : `<span class="badge badge-hard">✗ Wrong (Chose ${LETTERS[ans.selectedDisplayIndex]}, Right: ${LETTERS[q.correctDisplayIndex]})</span>`;

        return `
          <article class="review-item">
            <div class="q-meta-row">
              <div class="q-badges">
                <strong>#${idx + 1}</strong>
                <span class="badge badge-accent">${HIGHLIGHTER.escapeHtml(q.topic)}</span>
                <span class="badge">${HIGHLIGHTER.escapeHtml(q.subtopic)}</span>
                <span class="badge">${HIGHLIGHTER.escapeHtml(q.difficulty)}</span>
              </div>
              ${statusBadge}
            </div>
            <p class="q-text" style="font-size: 0.98rem">${formatInlineCode(q.question)}</p>
            ${
              q.code
                ? `<div class="code-wrap"><div class="code-body">${HIGHLIGHTER.renderCodeHtml(q.code, q.language)}</div></div>`
                : ""
            }
            <p style="margin: 0.4rem 0; font-size: 0.9rem">
              <strong>Correct Option (${LETTERS[q.correctDisplayIndex]}):</strong>
              ${formatInlineCode(q.displayOptions[q.correctDisplayIndex])}
            </p>
            <p class="exp-body" style="margin-bottom: 0.5rem">
              <strong>Why:</strong> ${formatInlineCode(q.explanation)}
            </p>
            <div class="takeaway-box">
              <strong>Takeaway:</strong> ${formatInlineCode(q.takeaway)}
            </div>
          </article>
        `;
      })
      .join("");

    view.innerHTML = `
      <div class="summary-hero">
        <div>
          <span class="hero-badge">${HIGHLIGHTER.escapeHtml(currentSession.title)}</span>
          <h1 style="margin: 0 0 0.35rem">${summary.correct} / ${summary.total} Correct (${summary.scorePct}%)</h1>
          <p style="margin: 0; color: var(--ink-muted)">
            Answered: ${summary.answered} · Wrong: ${summary.wrong} · Skipped: ${summary.unanswered} ·
            Accuracy on Attempted: ${summary.accuracy}% · Duration: ${formatDuration(durationSec)}
          </p>
        </div>
        <div class="hero-actions">
          <button type="button" class="btn" id="btnSummaryBackDash">← Back to Dashboard</button>
          ${
            wrongQuestions.length > 0
              ? `<button type="button" class="btn btn-primary" id="btnRetryWrongSession">Retry ${wrongQuestions.length} Wrong Questions (Reshuffled)</button>`
              : ""
          }
          <button type="button" class="btn" id="btnRetakeSameMode">New Shuffled Set</button>
        </div>
      </div>

      <section class="panel">
        <div class="panel-head">
          <h2 class="panel-title">Topic-Wise Performance Breakdown</h2>
        </div>
        <div style="overflow-x: auto">
          <table class="topic-breakdown-table">
            <thead>
              <tr>
                <th>Topic</th>
                <th>Questions</th>
                <th>Answered</th>
                <th>Correct</th>
                <th>Wrong</th>
                <th>Accuracy</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </section>

      <div class="section-head">
        <h2>All Questions &amp; Explanations (${currentSession.questions.length})</h2>
      </div>
      <div class="review-list">${reviewHtml}</div>
    `;

    el("btnSummaryBackDash").addEventListener("click", renderDashboard);
    const retryWrongBtn = el("btnRetryWrongSession");
    if (retryWrongBtn) {
      retryWrongBtn.addEventListener("click", () => {
        startQuizSession({
          mode: "wrong",
          title: "Retry Wrong Questions",
          filters: { ids: wrongQuestions.map((q) => q.id) },
          shuffleQuestions: true,
          shuffleOptions: true,
          revealMode: "instant"
        });
      });
    }
    el("btnRetakeSameMode").addEventListener("click", () => {
      if (currentSession.mode === "mock35") {
        startQuizSession({
          mode: "mock35",
          title: "35-Question TNP Screening Mock",
          shuffleQuestions: true,
          shuffleOptions: true,
          revealMode: currentSession.revealMode,
          timedSeconds: currentSession.timedSeconds
        });
      } else {
        renderDashboard();
      }
    });
  }

  function populateTopicFilter() {
    const sel = el("filterTopic");
    TOPICS.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.slug;
      opt.textContent = `${t.index}. ${t.name}`;
      sel.appendChild(opt);
    });
  }

  function bindEvents() {
    el("btnBrandHome").addEventListener("click", renderDashboard);
    el("btnNavHome").addEventListener("click", renderDashboard);
    el("btnBackDashboard").addEventListener("click", renderDashboard);

    el("btnThemeToggle").addEventListener("click", () => {
      applyTheme(store.preferences.theme === "dark" ? "light" : "dark");
    });

    const launchMockInstant = () =>
      startQuizSession({
        mode: "mock35",
        title: "35-Q TNP Screening (Instant Reveal)",
        shuffleQuestions: true,
        shuffleOptions: true,
        revealMode: "instant",
        timedSeconds: 0
      });

    el("btnNavMock35").addEventListener("click", launchMockInstant);
    el("btnStartMock35Instant").addEventListener("click", launchMockInstant);

    el("btnStartMock35Exam").addEventListener("click", () => {
      startQuizSession({
        mode: "mock35",
        title: "35-Q TNP Screening Timed Exam",
        shuffleQuestions: true,
        shuffleOptions: true,
        revealMode: "exam",
        timedSeconds: 35 * 60
      });
    });

    el("btnStartAllMixed").addEventListener("click", () => {
      startQuizSession({
        mode: "custom",
        title: "Full Bank Shuffled Marathon",
        shuffleQuestions: true,
        shuffleOptions: el("optShuffleOptions").checked,
        revealMode: el("optInstantReveal").checked ? "instant" : "confirm"
      });
    });

    el("btnNavWrong").addEventListener("click", () => {
      const stats = computeGlobalStats();
      if (!stats.wrongIds.length) {
        alert("No wrong answers recorded yet! Any missed questions will appear here for focused review.");
        return;
      }
      startQuizSession({
        mode: "wrong",
        title: `Wrong-Answer Review (${stats.wrongIds.length} Qs)`,
        filters: { ids: stats.wrongIds },
        shuffleQuestions: true,
        shuffleOptions: true,
        revealMode: "instant"
      });
    });

    el("btnNavBookmarks").addEventListener("click", () => {
      const stats = computeGlobalStats();
      if (!stats.bookmarkIds.length) {
        alert("No bookmarked questions yet! Press B or click Bookmark during practice to save questions.");
        return;
      }
      startQuizSession({
        mode: "bookmarks",
        title: `Bookmarked Questions (${stats.bookmarkIds.length} Qs)`,
        filters: { ids: stats.bookmarkIds },
        shuffleQuestions: false,
        shuffleOptions: el("optShuffleOptions").checked,
        revealMode: "instant"
      });
    });

    [
      "filterTopic",
      "filterDifficulty",
      "filterLanguage",
      "filterType",
      "filterPattern",
      "filterSearch",
      "optUnattemptedOnly"
    ].forEach((id) => {
      el(id).addEventListener("input", updateFilterPreview);
      el(id).addEventListener("change", updateFilterPreview);
    });

    [
      "optShuffleQuestions",
      "optShuffleOptions",
      "optInstantReveal"
    ].forEach((id) => {
      el(id).addEventListener("change", () => {
        store.preferences.shuffleQuestions = el("optShuffleQuestions").checked;
        store.preferences.shuffleOptions = el("optShuffleOptions").checked;
        store.preferences.instantReveal = el("optInstantReveal").checked;
        STORAGE.saveStore(store);
      });
    });

    el("btnResetFilters").addEventListener("click", () => {
      el("filterTopic").value = "all";
      el("filterDifficulty").value = "all";
      el("filterLanguage").value = "all";
      el("filterType").value = "all";
      el("filterPattern").value = "";
      el("filterSearch").value = "";
      el("optUnattemptedOnly").checked = false;
      updateFilterPreview();
    });

    el("btnLaunchFiltered").addEventListener("click", () => {
      startQuizSession({
        mode: "custom",
        title: "Custom Filtered Drill",
        filters: getCurrentFilters(),
        shuffleQuestions: el("optShuffleQuestions").checked,
        shuffleOptions: el("optShuffleOptions").checked,
        revealMode: el("optInstantReveal").checked ? "instant" : "confirm"
      });
    });

    el("btnResetProgress").addEventListener("click", () => {
      if (confirm("Reset all solved stats, wrong-answer history, bookmarks, and mock scores?")) {
        STORAGE.resetAllProgress(store);
        renderDashboard();
      }
    });

    el("btnBookmarkQ").addEventListener("click", () => {
      if (!currentSession) return;
      const q = currentSession.questions[currentSession.currentIndex];
      STORAGE.toggleBookmark(store, q.id);
      renderHeaderAndMetrics();
      updateQuizHeaderAndPalette();
    });

    el("btnReshuffleOpts").addEventListener("click", () => {
      if (!currentSession) return;
      const q = currentSession.questions[currentSession.currentIndex];
      const isExam = currentSession.revealMode === "exam" && !currentSession.submittedAt;
      if (isExam && currentSession.answers[q.id]) return;
      if (currentViewMode === "feed") {
        currentSession.questions.forEach(item => {
          const isExam = currentSession.revealMode === "exam" && !currentSession.submittedAt;
          if (!(isExam && currentSession.answers[item.id])) {
            ENGINE.clearAnswerAndReshuffle(currentSession, item.id);
          }
        });
      } else {
        ENGINE.clearAnswerAndReshuffle(currentSession, q.id);
      }
      pendingSelectedDisplayIdx = null;
      renderCurrentQuestion();
    });

    el("btnFinishSession").addEventListener("click", finishCurrentSession);

    document.addEventListener("keydown", (e) => {
      if (el("quizView").classList.contains("hidden") || !currentSession) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

      const key = e.key.toLowerCase();
      if (key === "1" || key === "a") handleOptionAction(0);
      else if (key === "2" || key === "b") {
        // Note: 'b' bookmarks ONLY if shift/alt? No, let's keep A-D for options and M/S for bookmark or handle carefully!
        //Wait: kbd hint says B bookmark — let's use 1-4 OR a/b/c/d? Wait conflict on 'b'!
        // Let's check: use 1-4 for options OR a/c/d/b? No, better: 1-4 for options, K or M for bookmark, OR A-D for options & 's' for Save/Bookmark! Let's update kbd-hint cleanly too!
        handleOptionAction(1);
      } else if (key === "3" || key === "c") handleOptionAction(2);
      else if (key === "4" || key === "d") handleOptionAction(3);
      else if (key === "s") el("btnBookmarkQ").click();
      else if (key === "r") el("btnReshuffleOpts").click();
      else if (e.key === "ArrowLeft") {
        const prev = el("btnPrevQ");
        if (prev && !prev.disabled) prev.click();
      } else if (e.key === "ArrowRight") {
        const next = el("btnNextQ");
        if (next) next.click();
      } else if (e.key === "Enter") {
        const confirmBtn = el("btnConfirmAnswer");
        if (confirmBtn && !confirmBtn.disabled) confirmBtn.click();
        else {
          const next = el("btnNextQ");
          if (next) next.click();
        }
      }
    });
  }

  function init() {
    applyTheme(store.preferences.theme || "dark");
    el("optShuffleQuestions").checked = store.preferences.shuffleQuestions !== false;
    el("optShuffleOptions").checked = store.preferences.shuffleOptions !== false;
    el("optInstantReveal").checked = store.preferences.instantReveal !== false;
    populateTopicFilter();
    bindEvents();
    renderDashboard();
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
