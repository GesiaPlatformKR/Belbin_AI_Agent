# Analysis Rules Draft (MVP)

Goal
- Provide a simple, repeatable rule set for scoring and insights.
- Keep the first version easy to understand and adjust.
- Lock v1 rules for MVP to reduce churn across teams.

Role list (use these exact names as keys)
- Plant (PL): idea generator
- Resource Investigator (RI): external connections, opportunities
- Coordinator (CO): clarifies goals, chairs meetings
- Shaper (SH): drives action, keeps momentum
- Monitor Evaluator (ME): logical judge, evaluates options
- Teamworker (TW): supports people, reduces conflict
- Implementer (IM): turns plans into tasks
- Completer Finisher (CF): quality and detail focus
- Specialist (SP): deep domain expertise

Score normalization
- Target range is 0 to 100.
- If source is 1 to 10, multiply by 10.
- If source is 1 to 5, multiply by 20.
- If source is already 0 to 100, keep as-is.

Team role score
- For each role, calculate the average of all member scores for that role.
- If a member has no score for a role, treat it as 0 for now.
- Result is a team-level score per role (0 to 100).

Top and bottom roles
- Sort roles by team score (high to low).
- Top roles: the top 2 roles.
- Bottom roles: the bottom 2 roles.
- Ties: break by role name (A to Z).

Thresholds (v1 defaults, locked for MVP)
- Strong: score >= 60
- Neutral: score 41 to 59
- Weak: score <= 40

Balance flags (simple rules)
- MISSING_ROLE:<role> if score < 30
- OVER_RELIANCE if top role >= 80 and second role <= 55
- LOW_DIVERSITY if fewer than 4 roles have score >= 50
- HIGH_GAP if (max score - min score) >= 50

Action card rules (MVP)
- Create 1 to 3 action cards.
- Priority order:
  1) One for each MISSING_ROLE (up to 2)
  2) One for OVER_RELIANCE if it exists
  3) Otherwise, one for the weakest role

Action card suggestions by role
- Plant: Add a short idea-generation step at the start of planning.
- Resource Investigator: Assign someone to gather external inputs weekly.
- Coordinator: Nominate a facilitator for meetings and decisions.
- Shaper: Set clear deadlines and decision points for the team.
- Monitor Evaluator: Add a review step before final decisions.
- Teamworker: Schedule a short weekly check-in to surface issues.
- Implementer: Convert goals into a clear task list with owners.
- Completer Finisher: Add a quality checklist before delivery.
- Specialist: Bring in or consult a domain expert for key work.

Over-reliance suggestion
- Rotate responsibilities so one role does not dominate key decisions.

Report summary guidance
- Title: "Team Role Snapshot"
- Summary text: "Top roles: X, Y. Gaps: A, B."
- Highlights: one line per top role (use role description).
- Risks: one line per balance flag.
- Next steps: based on action cards.

Notes
- These rules are intentionally simple for MVP.
- Adjust thresholds after 2 to 3 real team tests, with shared agreement.
