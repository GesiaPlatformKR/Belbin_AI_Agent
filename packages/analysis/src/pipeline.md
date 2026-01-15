# Analysis Pipeline Draft (MVP)

Purpose
Turn AssessmentInput into AnalysisResult and ReportSummary.

Inputs and outputs
- Input: AssessmentInput + Team
- Output: AnalysisResult, ReportSummary, ActionCard (optional), Reminder (optional)

Pipeline steps (simple view)
1) Receive input
   - Team data and assessment input arrive.

2) Validate
   - Check required fields (team_id, members, input data).
   - If missing, return a clear error message.

3) Normalize
   - Convert input to a standard role list.
   - Make sure role names match the shared schema.

4) Calculate role scores
   - For each role, compute a score per team (sum or average).

5) Identify top and bottom roles
   - Top 2 roles = strengths.
   - Bottom 2 roles = gaps.

6) Balance checks
   - Missing role: no member above a simple threshold.
   - Over-reliance: one role dominates the total.

7) Generate insights
   - Highlights: strengths and positive patterns.
   - Risks: gaps or imbalances.

8) Create action cards (MVP)
   - 1 to 3 simple suggested actions.
   - Example: "Add a Coordinator in planning meetings".

9) Build report summary
   - Short title, summary text, highlights, risks, next steps.

MVP rules (keep it simple)
- Use fixed thresholds for now (example: 60 for strong role, 40 for weak role).
- Use only team-level scores first, not per-person deep analysis.
- Start with rule-based text (not AI) for speed and clarity.

References
- Data model: packages/shared/schema/data-model.md
