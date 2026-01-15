const ROLE_ORDER = [
  "Plant",
  "Resource Investigator",
  "Coordinator",
  "Shaper",
  "Monitor Evaluator",
  "Teamworker",
  "Implementer",
  "Completer Finisher",
  "Specialist",
];

const ROLE_META = {
  "Plant": { code: "PL", desc: "idea generator" },
  "Resource Investigator": { code: "RI", desc: "external connections, opportunities" },
  "Coordinator": { code: "CO", desc: "clarifies goals, chairs meetings" },
  "Shaper": { code: "SH", desc: "drives action, keeps momentum" },
  "Monitor Evaluator": { code: "ME", desc: "logical judge, evaluates options" },
  "Teamworker": { code: "TW", desc: "supports people, reduces conflict" },
  "Implementer": { code: "IM", desc: "turns plans into tasks" },
  "Completer Finisher": { code: "CF", desc: "quality and detail focus" },
  "Specialist": { code: "SP", desc: "deep domain expertise" },
};

const SAMPLE_INPUT = {
  team: {
    team_id: "team_001",
    name: "Alpha",
    created_at: "2026-01-15T12:00:00Z",
    members: [
      {
        member_id: "m1",
        name: "Jin",
        scores: {
          "Plant": 80,
          "Resource Investigator": 40,
          "Coordinator": 60,
          "Shaper": 70,
          "Monitor Evaluator": 50,
          "Teamworker": 50,
          "Implementer": 60,
          "Completer Finisher": 30,
          "Specialist": 20,
        },
      },
      {
        member_id: "m2",
        name: "Sora",
        scores: {
          "Plant": 60,
          "Resource Investigator": 50,
          "Coordinator": 60,
          "Shaper": 60,
          "Monitor Evaluator": 30,
          "Teamworker": 60,
          "Implementer": 40,
          "Completer Finisher": 40,
          "Specialist": 30,
        },
      },
    ],
  },
  input: {
    input_id: "in_001",
    team_id: "team_001",
    source_type: "manual",
    raw_text: "Short summary of team roles",
    received_at: "2026-01-15T12:30:00Z",
  },
};

const SAMPLE_OUTPUT = {
  analysis: {
    analysis_id: "an_001",
    team_id: "team_001",
    input_id: "in_001",
    role_scores: {
      "Plant": 70,
      "Resource Investigator": 45,
      "Coordinator": 60,
      "Shaper": 65,
      "Monitor Evaluator": 40,
      "Teamworker": 55,
      "Implementer": 50,
      "Completer Finisher": 35,
      "Specialist": 25,
    },
    top_roles: ["Plant", "Shaper"],
    bottom_roles: ["Specialist", "Completer Finisher"],
    balance_flags: ["MISSING_ROLE:Specialist"],
    generated_at: "2026-01-15T12:40:00Z",
  },
  report: {
    analysis_id: "an_001",
    title: "Team Role Snapshot",
    summary_text: "Top roles: Plant, Shaper. Gaps: Specialist, Completer Finisher.",
    highlights: [
      "Plant: idea generator",
      "Shaper: drives action, keeps momentum",
    ],
    risks: ["Missing role: Specialist"],
    next_steps: ["Bring in or consult a domain expert for key work."],
    report_id: "rep_001",
  },
  action_cards: [
    {
      analysis_id: "an_001",
      title: "Bring in or consult a domain expert for key work.",
      status: "todo",
      card_id: "ac_001",
    },
  ],
};

const THRESHOLDS = {
  strong: 60,
  weak: 40,
};

const $ = (id) => document.getElementById(id);

const createEl = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const normalizeScore = (value) => {
  const raw = Number(value);
  if (!Number.isFinite(raw) || raw <= 0) return 0;
  if (raw <= 5) return raw * 20;
  if (raw <= 10) return raw * 10;
  return raw;
};

const scoreTier = (value) => {
  if (value >= THRESHOLDS.strong) return "strong";
  if (value <= THRESHOLDS.weak) return "weak";
  return "neutral";
};

const sortRolesByScore = (roleScores, direction = "desc") => {
  const factor = direction === "asc" ? 1 : -1;
  return ROLE_ORDER.slice().sort((a, b) => {
    const scoreA = Number(roleScores[a] || 0);
    const scoreB = Number(roleScores[b] || 0);
    if (scoreA !== scoreB) return (scoreA - scoreB) * factor;
    return a.localeCompare(b);
  });
};

const buildSummaryText = (topRoles, bottomRoles) => {
  const top = topRoles.length ? topRoles.join(", ") : "-";
  const bottom = bottomRoles.length ? bottomRoles.join(", ") : "-";
  return `Top roles: ${top}. Gaps: ${bottom}.`;
};

const buildHighlights = (topRoles) =>
  topRoles.map((role) => {
    const desc = ROLE_META[role]?.desc || "";
    return desc ? `${role}: ${desc}` : role;
  });

const humanizeFlag = (flag) => {
  if (flag.startsWith("MISSING_ROLE:")) {
    const role = flag.split(":")[1];
    return { text: `Missing role: ${role}`, tone: "gap" };
  }
  if (flag === "OVER_RELIANCE") {
    return { text: "Over-reliance on one role", tone: "warn" };
  }
  if (flag === "LOW_DIVERSITY") {
    return { text: "Too few strong roles", tone: "warn" };
  }
  if (flag === "HIGH_GAP") {
    return { text: "Large gap between strongest and weakest roles", tone: "gap" };
  }
  return { text: flag, tone: "neutral" };
};

const renderTeamMeta = () => {
  const team = SAMPLE_INPUT.team;
  const analysis = SAMPLE_OUTPUT.analysis;
  if (team) {
    $("team-name").textContent = team.name || "-";
    $("team-count").textContent = `${team.members.length} members`;
  }
  $("generated-at").textContent = analysis.generated_at || "-";
};

const renderPillList = (id, roles) => {
  const container = $(id);
  container.innerHTML = "";
  roles.forEach((role) => {
    const li = createEl("li", "pill");
    const code = ROLE_META[role]?.code || "";
    const codeEl = createEl("strong", null, code);
    const nameEl = createEl("span", null, role);
    li.appendChild(codeEl);
    li.appendChild(nameEl);
    container.appendChild(li);
  });
};

const renderFlags = () => {
  const container = $("balance-flags");
  container.innerHTML = "";
  SAMPLE_OUTPUT.analysis.balance_flags.forEach((flag) => {
    const info = humanizeFlag(flag);
    const li = createEl("li", `signal ${info.tone}`);
    li.textContent = info.text;
    container.appendChild(li);
  });
};

const renderCompass = () => {
  const analysis = SAMPLE_OUTPUT.analysis;
  const center = 160;
  const radius = 120;
  const step = (Math.PI * 2) / ROLE_ORDER.length;
  const polygon = $("radar-shape");
  const pointsGroup = $("radar-points");
  const list = $("role-points");

  if (!polygon || !pointsGroup || !list) return;

  pointsGroup.innerHTML = "";
  list.innerHTML = "";

  const points = ROLE_ORDER.map((role, index) => {
    const score = Number(analysis.role_scores[role] || 0);
    const angle = -Math.PI / 2 + index * step;
    const r = (score / 100) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);

    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", x.toFixed(1));
    circle.setAttribute("cy", y.toFixed(1));
    circle.setAttribute("r", "4");
    const tier = scoreTier(score);
    circle.setAttribute(
      "fill",
      tier === "strong" ? "#0f7c8a" : tier === "weak" ? "#ee6c4d" : "#8ea38b"
    );
    pointsGroup.appendChild(circle);

    const li = createEl("li", "role-point");
    const labelWrap = createEl("span");
    const dot = createEl("span", `point-dot ${tier}`);
    const label = createEl("span", null, role);
    labelWrap.appendChild(dot);
    labelWrap.appendChild(label);
    li.appendChild(labelWrap);
    li.appendChild(createEl("span", null, String(score)));
    list.appendChild(li);

    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  polygon.setAttribute("points", points.join(" "));
};

const renderRoleBreakdown = () => {
  const container = $("role-breakdown");
  container.innerHTML = "";

  ROLE_ORDER.forEach((role) => {
    const score = Number(SAMPLE_OUTPUT.analysis.role_scores[role] || 0);
    const tier = scoreTier(score);
    const card = createEl("div", `role-card tier-${tier}`);

    const header = createEl("div", "role-title");
    const title = createEl("h4", null, role);
    const code = createEl("span", "role-code", ROLE_META[role]?.code || "");
    header.appendChild(title);
    header.appendChild(code);

    const desc = createEl("div", "role-desc", ROLE_META[role]?.desc || "");

    const scoreLine = createEl("div", "score-line");
    const scoreValue = createEl("div", "score", String(score));
    const scoreLabel = createEl("div", "score-label", tier);
    scoreLine.appendChild(scoreValue);
    scoreLine.appendChild(scoreLabel);

    const meter = createEl("div", "meter");
    const fill = createEl("span");
    fill.style.width = `${Math.min(score, 100)}%`;
    meter.appendChild(fill);

    card.appendChild(header);
    card.appendChild(desc);
    card.appendChild(scoreLine);
    card.appendChild(meter);

    container.appendChild(card);
  });
};

const renderActionCards = () => {
  const container = $("action-cards");
  container.innerHTML = "";

  SAMPLE_OUTPUT.action_cards.forEach((card) => {
    const wrapper = createEl("div", "action-card");
    const status = createEl("span", "status-chip", card.status || "todo");
    const title = createEl("h4", null, card.title || "");
    wrapper.appendChild(status);
    wrapper.appendChild(title);
    container.appendChild(wrapper);
  });
};

const renderReport = (topRoles, bottomRoles) => {
  const report = SAMPLE_OUTPUT.report;
  $("report-summary").textContent = buildSummaryText(topRoles, bottomRoles);

  const highlights = $("report-highlights");
  const risks = $("report-risks");
  const nextSteps = $("report-next-steps");

  [highlights, risks, nextSteps].forEach((list) => (list.innerHTML = ""));

  buildHighlights(topRoles).forEach((item) => highlights.appendChild(createEl("li", null, item)));
  report.risks.forEach((item) => risks.appendChild(createEl("li", null, item)));
  report.next_steps.forEach((item) => nextSteps.appendChild(createEl("li", null, item)));
};

const renderMembers = () => {
  const container = $("member-list");
  container.innerHTML = "";

  SAMPLE_INPUT.team.members.forEach((member) => {
    const scores = member.scores || {};
    const sorted = ROLE_ORDER.map((role) => ({
      role,
      score: normalizeScore(scores[role] || 0),
    }))
      .sort((a, b) => b.score - a.score || a.role.localeCompare(b.role))
      .slice(0, 2);

    const card = createEl("div", "member-card");
    card.appendChild(createEl("div", "member-name", member.name));
    card.appendChild(createEl("div", "member-tag", "Primary signals"));

    sorted.forEach((item) => {
      const badge = createEl("div", "member-role");
      badge.appendChild(createEl("span", null, item.role));
      badge.appendChild(createEl("span", null, String(item.score)));
      card.appendChild(badge);
    });

    container.appendChild(card);
  });
};

const renderPage = () => {
  renderTeamMeta();
  renderCompass();
  const roleScores = SAMPLE_OUTPUT.analysis.role_scores || {};
  const topRoles = sortRolesByScore(roleScores, "desc").slice(0, 3);
  const bottomRoles = sortRolesByScore(roleScores, "asc").slice(0, 2);
  renderPillList("top-roles", topRoles);
  renderPillList("bottom-roles", bottomRoles);
  renderFlags();
  renderRoleBreakdown();
  renderActionCards();
  renderReport(topRoles, bottomRoles);
  renderMembers();
};

document.addEventListener("DOMContentLoaded", renderPage);
