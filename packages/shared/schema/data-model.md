# Data Model Draft (MVP)

Purpose
- Shared input and output format used by UI, API, and analysis.
- Keep it simple first, then refine after MVP.

Glossary
- string: plain text
- number: a score (0 to 100 for now)
- array: a list of items
- map: key-value pairs (example: role -> score)

Role keys (canonical list)
- Plant (PL)
- Resource Investigator (RI)
- Coordinator (CO)
- Shaper (SH)
- Monitor Evaluator (ME)
- Teamworker (TW)
- Implementer (IM)
- Completer Finisher (CF)
- Specialist (SP)

Entities

Team
- team_id (string)
- name (string)
- created_at (string, ISO date)
- members (array of Member)

Member
- member_id (string)
- name (string)
- email (string, optional)
- role_preferences (array of string, optional, use role keys)
- scores (map of string -> number, optional, use role keys)
- notes (string, optional)

AssessmentInput
- input_id (string)
- team_id (string)
- source_type (string, values: manual | upload)
- raw_text (string, optional)
- raw_file_name (string, optional)
- received_at (string, ISO date)

AnalysisResult
- analysis_id (string)
- team_id (string)
- input_id (string)
- role_scores (map of string -> number, use role keys)
- top_roles (array of string, use role keys)
- bottom_roles (array of string, use role keys)
- balance_flags (array of string)
- generated_at (string, ISO date)

ReportSummary
- report_id (string)
- analysis_id (string)
- title (string)
- summary_text (string)
- highlights (array of string)
- risks (array of string)
- next_steps (array of string)

ActionCard
- card_id (string)
- analysis_id (string)
- title (string)
- owner_member_id (string, optional)
- status (string, values: todo | doing | done)
- due_date (string, ISO date, optional)
- notes (string, optional)

Reminder
- reminder_id (string)
- target_type (string, values: action_card | report)
- target_id (string)
- channel (string, values: email | slack | kakao)
- schedule_at (string, ISO date)
- status (string, values: scheduled | sent | failed)

Example (minimal)
{
  "team": {
    "team_id": "team_001",
    "name": "Alpha",
    "created_at": "2026-01-15T12:00:00Z",
    "members": [
      { "member_id": "m1", "name": "Jin" },
      { "member_id": "m2", "name": "Sora" }
    ]
  },
  "input": {
    "input_id": "in_001",
    "team_id": "team_001",
    "source_type": "manual",
    "raw_text": "Short summary of team roles",
    "received_at": "2026-01-15T12:30:00Z"
  }
}

Notes
- All ids are strings.
- Dates are ISO format, example: 2026-01-15T12:00:00Z.
- Optional fields can be empty in MVP.
