import { bridgePlans, children, powerUpLevels, speakingSteps, themes } from "./data/weeks.js";

const elements = {
  childSelect: document.querySelector("#childSelect"),
  weekSelect: document.querySelector("#weekSelect"),
  themeSelect: document.querySelector("#themeSelect"),
  powerSelect: document.querySelector("#powerSelect"),
  stepSelect: document.querySelector("#stepSelect"),
  customWords: document.querySelector("#customWords"),
  customFrames: document.querySelector("#customFrames"),
  resetButton: document.querySelector("#resetButton"),
  downloadButton: document.querySelector("#downloadButton"),
  materialTitle: document.querySelector("#materialTitle"),
  levelBadge: document.querySelector("#levelBadge"),
  wordBank: document.querySelector("#wordBank"),
  sentenceFrames: document.querySelector("#sentenceFrames"),
  miniTalk: document.querySelector("#miniTalk"),
  practiceRhythm: document.querySelector("#practiceRhythm"),
  missionText: document.querySelector("#missionText"),
  sisterCorner: document.querySelector("#sisterCorner"),
  posterMount: document.querySelector("#posterMount"),
};

const state = {
  childId: "brother",
  week: "1",
  themeId: themes[0].id,
  powerId: "bridge",
  stepId: "ask-answer",
  customWords: "",
  customFrames: "",
};

let currentMaterial = null;
const PREVIEW_POSTER_WIDTH = 794;
const PREVIEW_POSTER_HEIGHT = Math.round((PREVIEW_POSTER_WIDTH * 297) / 210);

function option(label, value) {
  const node = document.createElement("option");
  node.value = value;
  node.textContent = label;
  return node;
}

function fillSelect(select, options, selectedValue) {
  select.replaceChildren(...options.map((item) => option(item.label, item.value)));
  select.value = selectedValue;
}

function setupControls() {
  fillSelect(
    elements.childSelect,
    children.map((child) => ({ label: child.label, value: child.id })),
    state.childId,
  );
  fillSelect(
    elements.weekSelect,
    themes.map((theme) => ({ label: `Week ${theme.week}`, value: String(theme.week) })),
    state.week,
  );
  fillSelect(
    elements.themeSelect,
    themes.map((theme) => ({ label: theme.title, value: theme.id })),
    state.themeId,
  );
  fillSelect(
    elements.powerSelect,
    powerUpLevels.map((level) => ({ label: `${level.label} (${level.cefr})`, value: level.id })),
    state.powerId,
  );
  fillSelect(
    elements.stepSelect,
    speakingSteps.map((step) => ({ label: step.label, value: step.id })),
    state.stepId,
  );

  elements.childSelect.addEventListener("change", () => {
    state.childId = elements.childSelect.value;
    resetCustomFields();
    render();
  });

  elements.weekSelect.addEventListener("change", () => {
    state.week = elements.weekSelect.value;
    const theme = themes.find((item) => String(item.week) === state.week);
    if (theme) {
      state.themeId = theme.id;
      elements.themeSelect.value = theme.id;
    }
    resetCustomFields();
    render();
  });

  elements.themeSelect.addEventListener("change", () => {
    state.themeId = elements.themeSelect.value;
    const theme = getTheme();
    state.week = String(theme.week);
    elements.weekSelect.value = state.week;
    resetCustomFields();
    render();
  });

  elements.powerSelect.addEventListener("change", () => {
    state.powerId = elements.powerSelect.value;
    resetCustomFields();
    render();
  });

  elements.stepSelect.addEventListener("change", () => {
    state.stepId = elements.stepSelect.value;
    render();
  });

  elements.customWords.addEventListener("input", () => {
    state.customWords = elements.customWords.value;
    render();
  });

  elements.customFrames.addEventListener("input", () => {
    state.customFrames = elements.customFrames.value;
    render();
  });

  elements.resetButton.addEventListener("click", () => {
    resetCustomFields();
    render();
  });

  elements.downloadButton.addEventListener("click", downloadPoster);
}

function getTheme() {
  return themes.find((theme) => theme.id === state.themeId) ?? themes[0];
}

function getPowerLevel() {
  return powerUpLevels.find((level) => level.id === state.powerId) ?? powerUpLevels[0];
}

function getSpeakingStep() {
  return speakingSteps.find((step) => step.id === state.stepId) ?? speakingSteps[0];
}

function getChild() {
  return children.find((child) => child.id === state.childId) ?? children[0];
}

function getBridgePlan(theme) {
  return bridgePlans[theme.id];
}

function isBridgeLevel(powerId) {
  return powerId === "bridge";
}

function uniqueWords(words) {
  return [...new Set(words.map((word) => word.trim()).filter(Boolean))];
}

function parseTextarea(value) {
  return value
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function linesFromTextarea(value) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function getDefaultWords(theme, childId) {
  if (childId === "sister") return theme.sisterWords3;
  if (childId === "brother" && isBridgeLevel(state.powerId)) return getBridgeWords(theme);
  if (childId === "family" && isBridgeLevel(state.powerId)) {
    return uniqueWords([...getBridgeWords(theme), ...theme.sisterWords3]);
  }
  if (childId === "family") return uniqueWords([...theme.brotherWords10, ...theme.sisterWords3]);
  return theme.brotherWords10;
}

function getBridgeWords(theme) {
  const plan = getBridgePlan(theme);
  if (!plan) return theme.brotherWords10;
  return [...plan.coreWords, ...plan.actionWords, ...plan.detailWords];
}

function getWordGroups(theme, childId, words, powerId) {
  if (childId === "sister") {
    return [
      { label: "Tiny Words", words: theme.sisterWords3 },
      { label: "Actions", words: theme.sisterActions.slice(0, 3) },
      { label: "Copy Cue", words: [`Say "${theme.sisterWords3[0]}!"`] },
    ];
  }

  const plan = getBridgePlan(theme);
  if (isBridgeLevel(powerId) && plan) {
    return [
      { label: "Core Words", words: plan.coreWords },
      { label: "Action / Use", words: plan.actionWords },
      { label: "Detail Words", words: plan.detailWords },
    ];
  }

  if (childId === "family" && plan) {
    return [
      { label: "Brother Words", words: theme.brotherWords10.slice(0, 6) },
      { label: "Little Sister", words: theme.sisterWords3 },
      { label: "Home Cue", words: [theme.familyMoment] },
    ];
  }

  return [
    { label: "Core Words", words: words.slice(0, 4) },
    { label: "Useful Words", words: words.slice(4, 7) },
    { label: "Detail Words", words: words.slice(7, 10) },
  ];
}

function splitWordsIntoGroups(words) {
  return [
    { label: "Core Words", words: words.slice(0, 4) },
    { label: "Action / Use", words: words.slice(4, 7) },
    { label: "Detail Words", words: words.slice(7, 10) },
  ].filter((group) => group.words.length);
}

function getDefaultFrames(theme, childId, powerId) {
  if (childId === "sister") {
    return [
      `Say "${theme.sisterWords3[0]}."`,
      `Copy "${theme.sisterWords3[1]}."`,
      `Do it: ${theme.sisterActions[0]}.`,
    ];
  }

  const plan = getBridgePlan(theme);
  if (isBridgeLevel(powerId) && plan) {
    if (childId === "family") {
      return [
        `Brother: ${plan.mustSay[0]}`,
        `Brother: ${plan.mustSay[1]}`,
        `Little Sister: ${theme.sisterWords3.join(", ")}.`,
      ];
    }
    return plan.mustSay;
  }

  const frames = theme.sentenceFramesByLevel[powerId] ?? theme.sentenceFramesByLevel.pu0;
  if (childId === "family") {
    return [
      `Brother: ${frames[0]}`,
      `Brother: ${frames[1]}`,
      `Little Sister: ${theme.sisterWords3.join(", ")}.`,
    ];
  }

  return frames;
}

function resetCustomFields() {
  state.customWords = "";
  state.customFrames = "";
}

function syncEditors(material) {
  if (!state.customWords) {
    elements.customWords.value = material.words.join(", ");
  }
  if (!state.customFrames) {
    elements.customFrames.value = material.frames.join("\n");
  }
}

function getDialogue(theme, childId, powerId) {
  const plan = getBridgePlan(theme);
  if (childId === "sister") {
    return [
      `Parent: ${theme.sisterWords3[0]}!`,
      `Child: ${theme.sisterWords3[0]}!`,
      `Parent: ${theme.sisterActions[0]}.`,
      "Child: copy or move.",
    ];
  }
  if (isBridgeLevel(powerId) && plan) {
    if (childId === "family") {
      return [
        `Parent: ${plan.parentQuestions[0]}`,
        `Brother: ${plan.childAnswers[0]}`,
        `Little Sister: ${theme.sisterWords3[0]}!`,
        `Parent: ${plan.parentQuestions[1]}`,
        `Brother: ${plan.childAnswers[1]}`,
      ];
    }
    return plan.parentQuestions.flatMap((question, index) => [
      `Parent: ${question}`,
      `Child: ${plan.childAnswers[index]}`,
    ]);
  }
  if (childId === "family") {
    return [
      `Parent: Brother, say: ${theme.sentenceFramesByLevel[powerId]?.[0] ?? theme.sentenceFramesByLevel.pu0[0]}`,
      `Brother: ${theme.sentenceFramesByLevel[powerId]?.[0] ?? theme.sentenceFramesByLevel.pu0[0]}`,
      `Parent: Little sister, say: ${theme.sisterWords3[0]}!`,
      `Little Sister: ${theme.sisterWords3[0]}!`,
    ];
  }
  const index = powerUpLevels.findIndex((level) => level.id === powerId);
  if (index <= 1) return theme.miniDialogue.start;
  if (index <= 3) return theme.miniDialogue.grow;
  return theme.miniDialogue.upper;
}

function getPracticeRhythm(childId, stepId, level) {
  const theme = getTheme();
  const plan = getBridgePlan(theme);
  if (childId === "sister") {
    return [
      "Hear the word with a real object.",
      "Copy one sound, word, or action.",
      "Stop while it is still fun.",
    ];
  }

  if (isBridgeLevel(level.id) && plan) {
    if (childId === "family") {
      return [
        "Brother leads the Must Say lines.",
        "Little sister copies one keyword or action.",
        "Parent repeats one question in a real home moment.",
      ];
    }
    return plan.dailyTasks;
  }

  const rhythms = {
    "listen-copy": [
      "Say each word twice with a clear beat.",
      "Copy each sentence frame after the parent.",
      "End with one confident sentence.",
    ],
    "say-choice": [
      "Parent gives two choices.",
      "Child answers with one complete sentence.",
      "Repeat with three different words.",
    ],
    substitute: [
      "Keep the sentence frame.",
      "Swap in three new words.",
      "Say the best sentence again without help.",
    ],
    "ask-answer": [
      "Parent asks two questions.",
      "Child asks one question back.",
      "Use a kind closing phrase.",
    ],
    "mini-talk": [
      `Say ${level.id === "pu0" ? "one or two" : "three to five"} connected sentences.`,
      "Use at least three target words.",
      "Record the strongest sentence.",
    ],
    mission: [
      "Use English in a real home moment.",
      "Finish the task without switching too quickly.",
      "Add one sentence beyond the script.",
    ],
  };

  if (childId === "family") {
    return [
      "Brother says the full sentence.",
      "Little sister copies one word or action.",
      "Parent repeats the same phrase in a real moment.",
    ];
  }

  return rhythms[stepId] ?? rhythms["listen-copy"];
}

function getMission(theme, childId, powerId, stepId) {
  const plan = getBridgePlan(theme);
  if (childId === "sister") {
    return `Toddler mode: hear ${theme.sisterWords3.join(", ")} and copy one action if she wants.`;
  }
  if (isBridgeLevel(powerId) && plan) {
    if (childId === "family") {
      return `Weekend Mini Show: ${plan.miniShow.join(" ")}`;
    }
    return `Weekend Mini Show: ${plan.miniShow.join(" ")}`;
  }
  if (childId === "family") {
    return `Family mode: brother completes "${theme.missionByLevel[powerId]}", while little sister copies ${theme.sisterWords3[0]} or ${theme.sisterActions[0]}.`;
  }

  const stepMissions = {
    "listen-copy": `Copy the frames clearly: ${theme.sentenceFramesByLevel[powerId][0]}`,
    "say-choice": "Answer with one choice, then say why if the level allows it.",
    substitute: "Use the same frame with three different words from the word bank.",
    "ask-answer": "Ask one question and answer one question with the parent.",
    "mini-talk": "Make a mini talk using at least three target words.",
    mission: theme.missionByLevel[powerId],
  };
  return stepMissions[stepId] ?? theme.missionByLevel[powerId];
}

function buildMaterial() {
  const theme = getTheme();
  const child = getChild();
  const level = getPowerLevel();
  const step = getSpeakingStep();
  const bridgePlan = getBridgePlan(theme);
  const defaultWords = getDefaultWords(theme, state.childId);
  const defaultFrames = getDefaultFrames(theme, state.childId, state.powerId);

  const customWords = state.customWords ? parseTextarea(state.customWords) : [];
  const customFrames = state.customFrames ? linesFromTextarea(state.customFrames) : [];
  const words = customWords.length ? customWords : defaultWords;
  const frames = customFrames.length ? customFrames : defaultFrames;

  return {
    theme,
    child,
    level,
    step,
    bridgePlan,
    isBridge: isBridgeLevel(state.powerId),
    title: theme.title,
    words,
    frames,
    wordGroups: customWords.length ? splitWordsIntoGroups(words) : getWordGroups(theme, state.childId, words, state.powerId),
    parentQuestions: bridgePlan?.parentQuestions ?? [],
    childAnswers: bridgePlan?.childAnswers ?? [],
    dailyTasks: bridgePlan?.dailyTasks ?? [],
    miniShow: bridgePlan?.miniShow ?? [],
    mustSay: bridgePlan?.mustSay ?? frames,
    dialogue: getDialogue(theme, state.childId, state.powerId),
    rhythm: getPracticeRhythm(state.childId, state.stepId, level),
    mission: getMission(theme, state.childId, state.powerId, state.stepId),
    sisterWords: theme.sisterWords3,
    sisterActions: theme.sisterActions,
  };
}

function render() {
  currentMaterial = buildMaterial();
  const material = currentMaterial;
  const isSister = state.childId === "sister";
  elements.powerSelect.disabled = isSister;

  elements.materialTitle.textContent = `Week ${material.theme.week}: ${material.title}`;
  elements.levelBadge.textContent = isSister ? "Toddler" : material.level.shortLabel;

  elements.wordBank.replaceChildren(
    ...material.words.map((word) => {
      const chip = document.createElement("span");
      chip.className = "word-chip";
      chip.textContent = word;
      return chip;
    }),
  );

  elements.sentenceFrames.replaceChildren(
    ...material.frames.map((frame) => {
      const item = document.createElement("li");
      item.textContent = frame;
      return item;
    }),
  );

  elements.miniTalk.replaceChildren(
    ...material.dialogue.map((line) => {
      const item = document.createElement("div");
      item.className = "dialogue-line";
      item.textContent = line;
      return item;
    }),
  );

  elements.practiceRhythm.replaceChildren(
    ...material.rhythm.map((line) => {
      const item = document.createElement("li");
      item.textContent = line;
      return item;
    }),
  );

  elements.missionText.textContent = material.mission;

  elements.sisterCorner.replaceChildren(
    buildSisterCard("Words", material.sisterWords.join(", ")),
    buildSisterCard("Actions", material.sisterActions.join(" / ")),
    buildSisterCard("Tiny Phrase", `Copy: "${material.sisterWords[0]}!"`),
  );

  elements.posterMount.innerHTML = `<div class="poster-scale-shell">${buildPosterMarkup(material)}</div>`;
  fitPosterPreview();
  syncEditors(material);
}

function fitPosterPreview() {
  const shell = elements.posterMount.querySelector(".poster-scale-shell");
  if (!shell) return;

  const availableWidth = Math.max(280, elements.posterMount.clientWidth - 16);
  const scale = Math.min(1, availableWidth / PREVIEW_POSTER_WIDTH);
  elements.posterMount.style.setProperty("--poster-scale", scale.toFixed(3));
  shell.style.width = `${Math.round(PREVIEW_POSTER_WIDTH * scale)}px`;
  shell.style.height = `${Math.round(PREVIEW_POSTER_HEIGHT * scale)}px`;
}

function buildSisterCard(title, body) {
  const card = document.createElement("div");
  card.className = "sister-card";
  const strong = document.createElement("strong");
  strong.textContent = title;
  const text = document.createElement("span");
  text.textContent = body;
  card.append(strong, text);
  return card;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function buildPosterMarkup(material) {
  const posterLevel = state.childId === "sister" ? "Toddler Mode" : material.level.shortLabel;
  const wordGroupHtml = material.wordGroups
    .map(
      (group) => `
        <div class="poster-word-group">
          <strong>${escapeHtml(group.label)}</strong>
          <div class="poster-words">${group.words.map((word) => `<span class="poster-word">${escapeHtml(word)}</span>`).join("")}</div>
        </div>
      `,
    )
    .join("");
  const mustSayHtml = material.frames
    .slice(0, 3)
    .map((frame) => `<li>${escapeHtml(frame)}</li>`)
    .join("");
  const qaHtml = material.parentQuestions.length
    ? material.parentQuestions
        .slice(0, 3)
        .map((question, index) => `<div class="qa-row"><b>Q</b><span>${escapeHtml(question)}</span><b>A</b><span>${escapeHtml(material.childAnswers[index] ?? "")}</span></div>`)
        .join("")
    : material.dialogue
        .slice(0, 4)
        .map((line) => `<div class="qa-row single"><b>${line.startsWith("Parent") ? "Q" : "A"}</b><span>${escapeHtml(line)}</span></div>`)
        .join("");
  const dailyTasks = material.dailyTasks.length ? material.dailyTasks : material.rhythm;
  const dayHtml = dailyTasks
    .slice(0, 7)
    .map((task) => {
      const [day, body] = task.includes(":") ? task.split(/:(.+)/).filter(Boolean) : ["Do", task];
      return `<div class="day-pill"><strong>${escapeHtml(day)}</strong><span>${escapeHtml(body.trim())}</span></div>`;
    })
    .join("");
  const miniShow = material.miniShow.length ? material.miniShow : [material.mission];
  const miniShowHtml = miniShow.map((line) => `<li>${escapeHtml(line)}</li>`).join("");

  return `
    <article class="poster wall-poster">
      <header class="poster-header wall-header">
        <div>
          <p class="poster-kicker">Week ${escapeHtml(material.theme.week)} · ${escapeHtml(material.child.label)} · Family Wall Poster</p>
          <h2 class="poster-title">${escapeHtml(material.title)}</h2>
          <p class="poster-subtitle">Say it, use it, show it at home.</p>
        </div>
        <div class="poster-hero-art" aria-hidden="true">
          <span></span><span></span><span></span>
        </div>
        <div class="poster-badge">${escapeHtml(posterLevel)}<br>${escapeHtml(material.step.label)}</div>
      </header>
      <section class="poster-wall-grid">
        <div class="poster-section word-wall">
          <h4>Word Bank</h4>
          ${wordGroupHtml}
        </div>
        <div class="poster-section must-wall">
          <h4>Must Say</h4>
          <ol class="poster-list must-list">${mustSayHtml}</ol>
        </div>
        <div class="poster-section qa-wall">
          <h4>Parent Questions / Child Answers</h4>
          <div class="qa-list">${qaHtml}</div>
        </div>
        <div class="poster-section week-wall">
          <h4>Mon-Sun Practice</h4>
          <div class="day-grid">${dayHtml}</div>
        </div>
        <div class="poster-section mini-wall">
          <h4>Weekend Mini Show</h4>
          <ol class="poster-list">${miniShowHtml}</ol>
        </div>
        <div class="poster-section sister-wall">
          <h4>Little Sister Corner</h4>
          <p class="poster-note">${escapeHtml(material.sisterWords.join(" · "))}<br>${escapeHtml(material.sisterActions.join(" / "))}</p>
        </div>
      </section>
    </article>
  `;
}

function downloadPoster() {
  if (!currentMaterial) return;
  const canvas = drawPosterCanvas(currentMaterial);
  canvas.toBlob((blob) => {
    if (!blob) {
      alert("Poster export failed. Try again after changing the selection.");
      return;
    }
    const link = document.createElement("a");
    const fileTheme = currentMaterial.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    link.download = `week-${currentMaterial.theme.week}-${fileTheme}-${state.childId}.png`;
    link.href = URL.createObjectURL(blob);
    document.body.appendChild(link);
    link.click();
    link.remove();
    const downloadUrl = link.href;
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);
  }, "image/png");
}

function drawPosterCanvas(material) {
  const width = 1240;
  const height = 1754;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const colors = {
    ink: "#1b2a36",
    paper: "#fbfaf6",
    white: "#ffffff",
    blue: "#3478b8",
    sky: "#d9edf7",
    yellow: "#f7d96b",
    coral: "#e85d4f",
    green: "#78b89c",
    lavender: "#b8a7d9",
    peach: "#ffd6c9",
    paleGreen: "#ecf4f0",
  };
  const pad = 64;
  const gap = 20;
  const contentWidth = width - pad * 2;

  ctx.fillStyle = colors.paper;
  ctx.fillRect(0, 0, width, height);
  ctx.textBaseline = "top";

  ctx.fillStyle = "#fff0bd";
  ctx.fillRect(0, 0, 190, height);
  ctx.fillStyle = "#eaf6ef";
  ctx.fillRect(width - 136, 0, 136, height);
  drawRoundRect(ctx, 34, 36, 108, 108, 20, colors.peach, null, 0);
  drawRoundRect(ctx, width - 190, 1520, 116, 116, 20, colors.yellow, null, 0);
  drawThemeIllustration(ctx, width - 408, 58, colors);

  ctx.fillStyle = colors.coral;
  ctx.font = "900 24px Arial, sans-serif";
  ctx.fillText(`WEEK ${material.theme.week} · ${material.child.label.toUpperCase()} · FAMILY WALL POSTER`, pad, 58);

  ctx.fillStyle = colors.ink;
  ctx.font = "900 78px Arial, sans-serif";
  wrapCanvasText(ctx, material.title, pad, 100, 720, 80, 2);
  ctx.fillStyle = "#41505c";
  ctx.font = "900 28px Arial, sans-serif";
  ctx.fillText("Say it. Use it. Show it at home.", pad, 248);

  const badgeText = state.childId === "sister" ? "Toddler" : material.level.shortLabel;
  drawRoundRect(ctx, width - pad - 272, 70, 272, 126, 16, colors.yellow, colors.ink, 6);
  ctx.fillStyle = colors.ink;
  ctx.font = "900 36px Arial, sans-serif";
  centerCanvasText(ctx, badgeText, width - pad - 136, 94, 230);
  ctx.font = "800 24px Arial, sans-serif";
  centerCanvasText(ctx, material.step.label, width - pad - 136, 142, 230);

  const leftW = 410;
  const rightW = contentWidth - leftW - gap;
  const startY = 316;
  drawWallSection(ctx, "WORD BANK", pad, startY, leftW, 596, colors, "#fffdfa", (inner) => {
    drawWordGroupsCanvas(ctx, material.wordGroups, inner.x, inner.y, inner.w, inner.h, colors);
  });

  drawWallSection(ctx, "MUST SAY", pad + leftW + gap, startY, rightW, 282, colors, "#fff7d7", (inner) => {
    drawMustSayCanvas(ctx, material.frames.slice(0, 3), inner.x, inner.y, inner.w, inner.h, colors);
  });

  drawWallSection(ctx, "PARENT QUESTIONS / CHILD ANSWERS", pad + leftW + gap, startY + 302, rightW, 294, colors, "#f6fbff", (inner) => {
    drawQaCanvas(ctx, material, inner.x, inner.y, inner.w, inner.h, colors);
  });

  drawWallSection(ctx, "MON-SUN PRACTICE", pad, 936, contentWidth, 246, colors, "#f6fbf2", (inner) => {
    drawDayTasksCanvas(ctx, material.dailyTasks.length ? material.dailyTasks : material.rhythm, inner.x, inner.y, inner.w, inner.h, colors);
  });

  drawWallSection(ctx, "WEEKEND MINI SHOW", pad, 1210, 668, 326, colors, "#fff5f2", (inner) => {
    drawMiniShowCanvas(ctx, material.miniShow.length ? material.miniShow : [material.mission], inner.x, inner.y, inner.w, inner.h, colors);
  });

  drawWallSection(ctx, "LITTLE SISTER CORNER", pad + 688, 1210, contentWidth - 688, 326, colors, "#f6f1fb", (inner) => {
    drawSisterCanvas(ctx, material, inner.x, inner.y, inner.w, inner.h, colors);
  });

  drawRoundRect(ctx, pad, 1570, contentWidth, 96, 18, colors.ink, null, 0);
  ctx.fillStyle = colors.white;
  ctx.font = "900 27px Arial, sans-serif";
  ctx.fillText(`Home moment: ${material.theme.familyMoment}`, pad + 28, 1598, contentWidth - 56);
  ctx.font = "800 21px Arial, sans-serif";
  ctx.fillText("One theme, short daily practice, confident weekend output.", pad + 28, 1634, contentWidth - 56);

  return canvas;
}

function drawThemeIllustration(ctx, x, y, colors) {
  drawRoundRect(ctx, x, y + 28, 92, 72, 14, colors.sky, colors.ink, 4);
  drawRoundRect(ctx, x + 62, y, 112, 82, 14, colors.yellow, colors.ink, 4);
  drawRoundRect(ctx, x + 128, y + 46, 96, 78, 14, colors.green, colors.ink, 4);
  ctx.fillStyle = colors.ink;
  ctx.font = "900 30px Arial, sans-serif";
  ctx.fillText("A", x + 102, y + 24);
  ctx.fillText("B", x + 168, y + 72);
  ctx.strokeStyle = colors.coral;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 64);
  ctx.lineTo(x + 72, y + 64);
  ctx.stroke();
}

function drawWallSection(ctx, title, x, y, width, height, colors, fill, drawBody) {
  drawRoundRect(ctx, x + 6, y + 8, width, height, 18, "rgba(27,42,54,0.12)", null, 0);
  drawRoundRect(ctx, x, y, width, height, 18, fill, colors.ink, 5);
  drawRoundRect(ctx, x + 24, y + 22, Math.min(width - 48, title.length * 15 + 42), 42, 21, colors.white, null, 0);
  ctx.fillStyle = colors.blue;
  ctx.font = "900 21px Arial, sans-serif";
  ctx.fillText(title, x + 42, y + 32, width - 72);
  drawBody({ x: x + 28, y: y + 82, w: width - 56, h: height - 110 });
}

function drawWordGroupsCanvas(ctx, groups, x, y, maxWidth, maxHeight, colors) {
  let currentY = y;
  const fills = [colors.paleGreen, "#fff1bd", "#e8f0ff"];
  groups.forEach((group, index) => {
    if (currentY > y + maxHeight - 66) return;
    ctx.fillStyle = index === 0 ? colors.coral : colors.blue;
    ctx.font = "900 22px Arial, sans-serif";
    ctx.fillText(group.label.toUpperCase(), x, currentY);
    currentY += 36;
    currentY = drawColorWordChips(ctx, group.words, x, currentY, maxWidth, y + maxHeight - currentY, fills[index % fills.length], colors);
    currentY += 24;
  });
}

function drawColorWordChips(ctx, words, x, y, maxWidth, maxHeight, fill, colors) {
  let currentX = x;
  let currentY = y;
  const chipHeight = 47;
  const gap = 12;
  ctx.font = "900 25px Arial, sans-serif";
  for (const word of words) {
    const chipWidth = Math.ceil(ctx.measureText(word).width) + 36;
    if (currentX + chipWidth > x + maxWidth) {
      currentX = x;
      currentY += chipHeight + gap;
    }
    if (currentY + chipHeight > y + maxHeight) break;
    drawRoundRect(ctx, currentX, currentY, chipWidth, chipHeight, 24, fill, null, 0);
    ctx.fillStyle = colors.ink;
    ctx.fillText(word, currentX + 18, currentY + 10);
    currentX += chipWidth + gap;
  }
  return currentY + chipHeight;
}

function drawMustSayCanvas(ctx, frames, x, y, maxWidth, maxHeight, colors) {
  let currentY = y;
  frames.forEach((frame, index) => {
    if (currentY > y + maxHeight - 52) return;
    drawRoundRect(ctx, x, currentY, maxWidth, 50, 15, colors.white, null, 0);
    ctx.fillStyle = colors.coral;
    ctx.font = "900 28px Arial, sans-serif";
    ctx.fillText(`${index + 1}.`, x + 16, currentY + 10);
    ctx.fillStyle = colors.ink;
    ctx.font = "900 27px Arial, sans-serif";
    wrapCanvasText(ctx, frame, x + 62, currentY + 11, maxWidth - 78, 32, 1);
    currentY += 56;
  });
}

function drawQaCanvas(ctx, material, x, y, maxWidth, maxHeight, colors) {
  const questions = material.parentQuestions.length ? material.parentQuestions : material.dialogue.filter((line) => line.startsWith("Parent")).map((line) => line.replace("Parent: ", ""));
  const answers = material.childAnswers.length ? material.childAnswers : material.dialogue.filter((line) => !line.startsWith("Parent")).map((line) => line.replace(/^(Child|Brother|Little Sister): /, ""));
  const rowHeight = Math.floor((maxHeight - 16) / 3);
  for (let index = 0; index < 3; index += 1) {
    const rowY = y + index * (rowHeight + 8);
    drawRoundRect(ctx, x, rowY, maxWidth, rowHeight, 15, colors.white, null, 0);
    drawRoundRect(ctx, x + 12, rowY + 10, 28, 28, 14, colors.coral, null, 0);
    ctx.fillStyle = colors.white;
    ctx.font = "900 17px Arial, sans-serif";
    ctx.fillText("Q", x + 21, rowY + 15);
    ctx.fillStyle = colors.ink;
    ctx.font = "800 18px Arial, sans-serif";
    wrapCanvasText(ctx, questions[index] ?? "", x + 50, rowY + 9, maxWidth - 62, 22, 1);
    ctx.fillStyle = colors.blue;
    ctx.font = "900 18px Arial, sans-serif";
    ctx.fillText("A:", x + 16, rowY + 34);
    ctx.fillStyle = colors.ink;
    ctx.font = "900 18px Arial, sans-serif";
    wrapCanvasText(ctx, answers[index] ?? "", x + 50, rowY + 34, maxWidth - 62, 22, 1);
  }
}

function drawDayTasksCanvas(ctx, tasks, x, y, maxWidth, maxHeight, colors) {
  const gap = 10;
  const cardW = (maxWidth - gap * 6) / 7;
  const dayColors = [colors.yellow, "#d9edf7", "#f7ddd9", "#eaf6ef", "#eee6fb", "#fff1bd", "#d7efe5"];
  tasks.slice(0, 7).forEach((task, index) => {
    const [day, body] = task.includes(":") ? task.split(/:(.+)/).filter(Boolean) : [`Day ${index + 1}`, task];
    const cardX = x + index * (cardW + gap);
    drawRoundRect(ctx, cardX, y, cardW, maxHeight, 16, dayColors[index % dayColors.length], colors.ink, 3);
    ctx.fillStyle = colors.coral;
    ctx.font = "900 21px Arial, sans-serif";
    ctx.fillText(day.trim(), cardX + 12, y + 14, cardW - 24);
    ctx.fillStyle = colors.ink;
    ctx.font = "900 19px Arial, sans-serif";
    wrapCanvasText(ctx, body.trim(), cardX + 12, y + 48, cardW - 24, 24, 4);
  });
}

function drawMiniShowCanvas(ctx, lines, x, y, maxWidth, maxHeight, colors) {
  ctx.fillStyle = colors.ink;
  ctx.font = "900 27px Arial, sans-serif";
  let currentY = y;
  lines.slice(0, 3).forEach((line, index) => {
    ctx.fillStyle = colors.coral;
    ctx.fillText(`${index + 1}.`, x, currentY);
    ctx.fillStyle = colors.ink;
    currentY = wrapCanvasText(ctx, line, x + 44, currentY, maxWidth - 44, 34, 3);
    currentY += 12;
  });
  drawRoundRect(ctx, x, y + maxHeight - 62, maxWidth, 56, 14, colors.white, null, 0);
  ctx.fillStyle = colors.blue;
  ctx.font = "900 22px Arial, sans-serif";
  ctx.fillText("Goal: say it without reading every word.", x + 18, y + maxHeight - 46, maxWidth - 36);
}

function drawSisterCanvas(ctx, material, x, y, maxWidth, maxHeight, colors) {
  drawRoundRect(ctx, x, y, maxWidth, 74, 16, colors.white, null, 0);
  ctx.fillStyle = colors.ink;
  ctx.font = "900 29px Arial, sans-serif";
  wrapCanvasText(ctx, material.sisterWords.join(" · "), x + 18, y + 18, maxWidth - 36, 34, 1);
  ctx.fillStyle = colors.ink;
  ctx.font = "800 23px Arial, sans-serif";
  wrapCanvasText(ctx, material.sisterActions.join(" / "), x, y + 96, maxWidth, 31, 3);
  ctx.fillStyle = colors.blue;
  ctx.font = "900 22px Arial, sans-serif";
  wrapCanvasText(ctx, `Copy cue: "${material.sisterWords[0]}!"`, x, y + maxHeight - 62, maxWidth, 30, 2);
}

function drawRoundRect(ctx, x, y, width, height, radius, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawSection(ctx, title, x, y, width, height, colors, drawBody) {
  drawRoundRect(ctx, x, y, width, height, 12, colors.white, colors.ink, 4);
  ctx.fillStyle = colors.blue;
  ctx.font = "900 22px Arial, sans-serif";
  ctx.fillText(title, x + 24, y + 22);
  drawBody({ x: x + 24, y: y + 66, w: width - 48, h: height - 88 });
}

function centerCanvasText(ctx, text, centerX, y, maxWidth) {
  const metrics = ctx.measureText(text);
  const x = centerX - Math.min(metrics.width, maxWidth) / 2;
  ctx.fillText(text, x, y, maxWidth);
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 6) {
  const words = String(text).split(/\s+/).filter(Boolean);
  let line = "";
  let currentY = y;
  let lines = 0;
  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY, maxWidth);
      currentY += lineHeight;
      lines += 1;
      line = words[i];
      if (lines >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line && lines < maxLines) {
    ctx.fillText(line, x, currentY, maxWidth);
    currentY += lineHeight;
  }
  return currentY;
}

function drawWordChips(ctx, words, x, y, maxWidth, maxHeight, colors) {
  let currentX = x;
  let currentY = y;
  const chipHeight = 44;
  const gap = 12;
  ctx.font = "900 24px Arial, sans-serif";
  for (const word of words) {
    const chipWidth = Math.ceil(ctx.measureText(word).width) + 34;
    if (currentX + chipWidth > x + maxWidth) {
      currentX = x;
      currentY += chipHeight + gap;
    }
    if (currentY + chipHeight > y + maxHeight) break;
    drawRoundRect(ctx, currentX, currentY, chipWidth, chipHeight, 22, colors.paleGreen, null, 0);
    ctx.fillStyle = colors.ink;
    ctx.fillText(word, currentX + 17, currentY + 9);
    currentX += chipWidth + gap;
  }
}

function getPosterFrames(material) {
  return material.frames.slice(0, 3).map((frame) => shortenPosterLine(frame, 54));
}

function shortenPosterLine(text, maxLength) {
  if (text.length <= maxLength) return text;
  const separators = [/ because /i, / so /i, / but /i, /, and /i, / and /i, /\. /, /,/];
  for (const separator of separators) {
    const candidate = text.split(separator)[0].trim();
    if (candidate.length >= 32 && candidate.length <= maxLength) {
      return addPeriod(candidate);
    }
  }
  const words = text.split(/\s+/);
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxLength) break;
    line = next;
  }
  return addPeriod(line);
}

function addPeriod(text) {
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

function drawNumberedList(ctx, items, x, y, maxWidth, maxHeight, colors, fontSize, maxLines = 2) {
  ctx.font = `800 ${fontSize}px Arial, sans-serif`;
  let currentY = y;
  items.forEach((item, index) => {
    if (currentY > y + maxHeight - fontSize) return;
    ctx.fillStyle = colors.coral;
    ctx.fillText(`${index + 1}.`, x, currentY);
    ctx.fillStyle = colors.ink;
    currentY = wrapCanvasText(ctx, item, x + 42, currentY, maxWidth - 42, fontSize + 11, maxLines);
    currentY += 6;
  });
}

setupControls();
window.addEventListener("resize", fitPosterPreview);
if ("ResizeObserver" in window) {
  new ResizeObserver(fitPosterPreview).observe(elements.posterMount);
}
render();
