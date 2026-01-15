# API Draft (MVP)

Base path
- /api

Endpoints (draft)

GET /health
- Purpose: basic health check
- Output: { "status": "ok" }

POST /teams
- Purpose: create a team
- Input: Team (without team_id)
- Output: Team (with team_id)

GET /teams/{team_id}
- Purpose: get a team
- Output: Team

POST /inputs
- Purpose: submit assessment input
- Input: AssessmentInput (without input_id)
- Output: AssessmentInput (with input_id)

POST /analysis/run
- Purpose: run analysis for an input
- Input: { "input_id": "..." }
- Output: AnalysisResult

POST /reports
- Purpose: generate a report summary
- Input: { "analysis_id": "..." }
- Output: ReportSummary

GET /reports/{report_id}
- Purpose: fetch a report summary
- Output: ReportSummary

POST /action-cards
- Purpose: create action cards from analysis
- Input: { "analysis_id": "..." }
- Output: array of ActionCard

POST /reminders
- Purpose: schedule reminders
- Input: Reminder (without reminder_id)
- Output: Reminder (with reminder_id)

Notes
- All request and response data follow packages/shared/schema/data-model.md.
- This is a draft for MVP; names and paths can change after UI feedback.
