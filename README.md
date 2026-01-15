# Belbin AI Agent (MVP)

팀의 **역할 균형**을 쉽고 빠르게 이해하고, 다음 행동으로 연결하는 도구입니다.  
개인을 평가하기보다 **팀의 조화와 빈자리를 시각화**하는 것이 목표입니다.

## 무엇을 하는 프로젝트인가요?
- 팀원들의 Belbin 역할 점수를 입력하면
- 팀의 강점/약점(균형)을 요약하고
- 바로 실행 가능한 액션카드를 제안합니다.

현재는 **UI 데모 + 분석 로직 샘플**이 준비된 MVP 단계입니다.

## 핵심 구성
- **UI (Balance Compass)**: 팀의 균형을 나침반/레이더 형태로 보여주는 화면
- **분석 엔진 (Python)**: 역할 점수 계산, 상/하위 역할 추출, 균형 플래그 생성
- **공통 스키마**: UI/분석/API가 함께 쓰는 데이터 구조 정의

## 빠른 확인 방법 (가장 쉬운 방법)
브라우저에서 다음 파일을 열면 UI 데모를 바로 볼 수 있습니다.
- `apps/web/index.html`

샘플 데이터는 여기서 바꿀 수 있습니다.
- `apps/web/app.js` (SAMPLE_INPUT, SAMPLE_OUTPUT)

## 분석 엔진 (샘플 실행)
샘플 입력/출력은 아래에 있습니다.
- 입력: `packages/analysis/src/examples/sample-input.json`
- 출력: `packages/analysis/src/examples/sample-output.json`

엔진 코드:
- `packages/analysis/src/engine.py`

## 폴더 구조 (요약)
- `apps/web/` UI 화면 (Balance Compass)
- `apps/api/` API 설계 초안
- `packages/analysis/` 분석 규칙/엔진
- `packages/shared/` 공통 데이터 스키마
- `docs/` 기획/문서
- `infra/` 배포/환경 설정

## 데이터 흐름 (개념)
입력(팀/점수) → 분석(역할 점수/균형 플래그) → 리포트/액션카드 → 공유/리마인드

## 현재 상태
- UI: 샘플 데이터로 동작하는 데모 화면
- 분석: 규칙 기반 MVP 로직 (AI 아님)
- API: 초안 문서만 존재

## 앞으로 추가될 수 있는 것
- 실제 입력 UI
- API 연동
- PDF/공유용 리포트
- 리마인드 발송 채널 연동

---
궁금한 점이 있으면 이슈로 남겨 주세요.

---

# Belbin AI Agent (MVP) — English

This project helps teams understand **role balance** at a glance and turn insights into action.  
It focuses on **team harmony and gaps**, not judging individuals.

## What does it do?
- Accepts Belbin role scores for team members
- Summarizes team strengths and gaps
- Suggests practical action cards

This repo is an MVP with a **UI demo + sample analysis logic**.

## Key pieces
- **UI (Balance Compass):** radar-style view of team balance
- **Analysis engine (Python):** score calculation, top/bottom roles, balance flags
- **Shared schema:** common data model for UI/analysis/API

## Quick start (UI demo)
Open this file in a browser:
- `apps/web/index.html`

Edit sample data here:
- `apps/web/app.js` (SAMPLE_INPUT, SAMPLE_OUTPUT)

## Analysis engine (sample)
Sample data:
- Input: `packages/analysis/src/examples/sample-input.json`
- Output: `packages/analysis/src/examples/sample-output.json`

Engine source:
- `packages/analysis/src/engine.py`

## Folder map (short)
- `apps/web/` UI demo (Balance Compass)
- `apps/api/` API draft
- `packages/analysis/` analysis rules/engine
- `packages/shared/` shared data schema
- `docs/` documentation
- `infra/` deployment/config

## Data flow (concept)
Input (team/scores) → Analysis (balance flags) → Report/Action cards → Share/Remind

## Current status
- UI: demo with sample data
- Analysis: rule-based MVP (no AI)
- API: draft only

## Possible next steps
- Real input UI
- API integration
- PDF/shareable report
- Reminder channels
