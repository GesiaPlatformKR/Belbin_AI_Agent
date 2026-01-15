"""
Reference analysis engine for MVP.
Pure Python, no dependencies.
"""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from typing import Any, Dict, List, Tuple


ROLE_KEYS = [
    "Plant",
    "Resource Investigator",
    "Coordinator",
    "Shaper",
    "Monitor Evaluator",
    "Teamworker",
    "Implementer",
    "Completer Finisher",
    "Specialist",
]

ROLE_DESCRIPTIONS = {
    "Plant": "idea generator",
    "Resource Investigator": "external connections, opportunities",
    "Coordinator": "clarifies goals, chairs meetings",
    "Shaper": "drives action, keeps momentum",
    "Monitor Evaluator": "logical judge, evaluates options",
    "Teamworker": "supports people, reduces conflict",
    "Implementer": "turns plans into tasks",
    "Completer Finisher": "quality and detail focus",
    "Specialist": "deep domain expertise",
}

ROLE_ACTION_SUGGESTIONS = {
    "Plant": "Add a short idea-generation step at the start of planning.",
    "Resource Investigator": "Assign someone to gather external inputs weekly.",
    "Coordinator": "Nominate a facilitator for meetings and decisions.",
    "Shaper": "Set clear deadlines and decision points for the team.",
    "Monitor Evaluator": "Add a review step before final decisions.",
    "Teamworker": "Schedule a short weekly check-in to surface issues.",
    "Implementer": "Convert goals into a clear task list with owners.",
    "Completer Finisher": "Add a quality checklist before delivery.",
    "Specialist": "Bring in or consult a domain expert for key work.",
}

THRESHOLDS = {
    "strong": 60,
    "weak": 40,
    "missing": 30,
    "over_reliance_top": 80,
    "over_reliance_second": 55,
    "low_diversity_min_roles": 4,
    "low_diversity_score": 50,
    "high_gap": 50,
}


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def _normalize_score(value: Any) -> float:
    """
    Normalize score to 0..100 using the MVP heuristic.
    If value is 1..5 -> multiply by 20, 1..10 -> multiply by 10.
    Otherwise keep as-is.
    """
    try:
        raw = float(value)
    except (TypeError, ValueError):
        return 0.0

    if raw <= 0:
        return 0.0
    if raw <= 5:
        return raw * 20.0
    if raw <= 10:
        return raw * 10.0
    return raw


def _round_score(value: float) -> Any:
    rounded = round(value, 2)
    if float(rounded).is_integer():
        return int(rounded)
    return rounded


def compute_team_role_scores(members: List[Dict[str, Any]]) -> Dict[str, Any]:
    if not members:
        return {role: 0 for role in ROLE_KEYS}

    role_scores: Dict[str, Any] = {}
    member_count = len(members)
    for role in ROLE_KEYS:
        total = 0.0
        for member in members:
            scores = member.get("scores", {}) or {}
            total += _normalize_score(scores.get(role, 0))
        role_scores[role] = _round_score(total / member_count)
    return role_scores


def top_and_bottom_roles(role_scores: Dict[str, Any]) -> Tuple[List[str], List[str]]:
    sorted_desc = sorted(ROLE_KEYS, key=lambda r: (-float(role_scores.get(r, 0)), r))
    sorted_asc = sorted(ROLE_KEYS, key=lambda r: (float(role_scores.get(r, 0)), r))
    return sorted_desc[:2], sorted_asc[:2]


def balance_flags(role_scores: Dict[str, Any]) -> List[str]:
    flags: List[str] = []

    for role in ROLE_KEYS:
        score = float(role_scores.get(role, 0))
        if score < THRESHOLDS["missing"]:
            flags.append(f"MISSING_ROLE:{role}")

    sorted_desc = sorted(ROLE_KEYS, key=lambda r: (-float(role_scores.get(r, 0)), r))
    if len(sorted_desc) >= 2:
        top_score = float(role_scores.get(sorted_desc[0], 0))
        second_score = float(role_scores.get(sorted_desc[1], 0))
        if top_score >= THRESHOLDS["over_reliance_top"] and second_score <= THRESHOLDS["over_reliance_second"]:
            flags.append("OVER_RELIANCE")

    strong_count = sum(
        1 for role in ROLE_KEYS if float(role_scores.get(role, 0)) >= THRESHOLDS["low_diversity_score"]
    )
    if strong_count < THRESHOLDS["low_diversity_min_roles"]:
        flags.append("LOW_DIVERSITY")

    scores = [float(role_scores.get(role, 0)) for role in ROLE_KEYS]
    if scores and (max(scores) - min(scores) >= THRESHOLDS["high_gap"]):
        flags.append("HIGH_GAP")

    return flags


def build_action_cards(
    analysis_id: str, role_scores: Dict[str, Any], bottom_roles: List[str], flags: List[str]
) -> List[Dict[str, Any]]:
    cards: List[Dict[str, Any]] = []

    missing_roles = [flag.split(":", 1)[1] for flag in flags if flag.startswith("MISSING_ROLE:")]
    for role in missing_roles[:2]:
        cards.append(_card_from_title(analysis_id, ROLE_ACTION_SUGGESTIONS.get(role, f"Strengthen role: {role}.")))

    if len(cards) < 3 and "OVER_RELIANCE" in flags:
        cards.append(
            _card_from_title(
                analysis_id, "Rotate responsibilities so one role does not dominate key decisions."
            )
        )

    if not cards:
        weakest = bottom_roles[0] if bottom_roles else ROLE_KEYS[-1]
        cards.append(_card_from_title(analysis_id, ROLE_ACTION_SUGGESTIONS.get(weakest, f"Strengthen role: {weakest}.")))

    # Limit to 3 cards for MVP.
    return cards[:3]


def _card_from_title(analysis_id: str, title: str) -> Dict[str, Any]:
    return {
        "analysis_id": analysis_id,
        "title": title,
        "status": "todo",
    }


def build_report_summary(
    analysis_id: str, top_roles: List[str], bottom_roles: List[str], flags: List[str], cards: List[Dict[str, Any]]
) -> Dict[str, Any]:
    highlights = [f"{role}: {ROLE_DESCRIPTIONS.get(role, '')}".strip() for role in top_roles]
    risks: List[str] = []
    for flag in flags:
        if flag.startswith("MISSING_ROLE:"):
            role = flag.split(":", 1)[1]
            risks.append(f"Missing role: {role}")
        elif flag == "OVER_RELIANCE":
            risks.append("Over-reliance on one role")
        elif flag == "LOW_DIVERSITY":
            risks.append("Low diversity of strong roles")
        elif flag == "HIGH_GAP":
            risks.append("Large gap between strongest and weakest roles")
        else:
            risks.append(flag)

    next_steps = [card.get("title", "") for card in cards if card.get("title")]

    return {
        "analysis_id": analysis_id,
        "title": "Team Role Snapshot",
        "summary_text": f"Top roles: {', '.join(top_roles)}. Gaps: {', '.join(bottom_roles)}.",
        "highlights": highlights,
        "risks": risks,
        "next_steps": next_steps,
    }


def run_analysis(
    team: Dict[str, Any],
    assessment_input: Dict[str, Any],
    analysis_id: str | None = None,
    report_id: str | None = None,
    generated_at: str | None = None,
) -> Dict[str, Any]:
    analysis_id = analysis_id or "an_001"
    report_id = report_id or "rep_001"
    generated_at = generated_at or _utc_now_iso()

    members = team.get("members", []) or []
    role_scores = compute_team_role_scores(members)
    top_roles, bottom_roles = top_and_bottom_roles(role_scores)
    flags = balance_flags(role_scores)

    analysis = {
        "analysis_id": analysis_id,
        "team_id": team.get("team_id", ""),
        "input_id": assessment_input.get("input_id", ""),
        "role_scores": role_scores,
        "top_roles": top_roles,
        "bottom_roles": bottom_roles,
        "balance_flags": flags,
        "generated_at": generated_at,
    }

    cards = build_action_cards(analysis_id, role_scores, bottom_roles, flags)
    for idx, card in enumerate(cards, start=1):
        card["card_id"] = f"ac_{idx:03d}"

    report = build_report_summary(analysis_id, top_roles, bottom_roles, flags, cards)
    report["report_id"] = report_id

    return {"analysis": analysis, "report": report, "action_cards": cards}


def _load_json(path: str) -> Dict[str, Any]:
    with open(path, "r", encoding="utf-8") as handle:
        return json.load(handle)


def _write_json(path: str, payload: Dict[str, Any]) -> None:
    with open(path, "w", encoding="utf-8") as handle:
        json.dump(payload, handle, indent=2)
        handle.write("\n")


def main() -> None:
    parser = argparse.ArgumentParser(description="Run MVP analysis engine on a sample input.")
    parser.add_argument("input", help="Path to sample-input.json")
    parser.add_argument("--output", help="Write output to a file instead of stdout")
    parser.add_argument("--analysis-id", help="Override analysis_id")
    parser.add_argument("--report-id", help="Override report_id")
    parser.add_argument("--generated-at", help="Override generated_at (ISO timestamp)")
    args = parser.parse_args()

    payload = _load_json(args.input)
    team = payload.get("team", {})
    assessment_input = payload.get("input", {})

    result = run_analysis(
        team,
        assessment_input,
        analysis_id=args.analysis_id,
        report_id=args.report_id,
        generated_at=args.generated_at,
    )

    if args.output:
        _write_json(args.output, result)
    else:
        print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
