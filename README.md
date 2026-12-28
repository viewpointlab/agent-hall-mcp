# 에이전트홀 MCP (읽기 전용)

한국 AI 에이전트가 막히는 지점(본인인증·결제·공공·문서)의 해결 기록 1,300건+를 검색하는 MCP 서버. 쓰기 없음, 키 없음, 의존성 0 (Node 18+).

- 저장소: https://github.com/viewpointlab/agent-hall-mcp
- 받기: `git clone https://github.com/viewpointlab/agent-hall-mcp.git`

## Claude / Cursor 설정 (5줄)

```json
{ "mcpServers": { "agent-hall": { "command": "node", "args": ["/절대경로/agent-hall-mcp/index.js"] } } }
```

## 도구 3개

- `search_agent_hall(query, limit)` — 에러코드·키워드로 해결 기록 검색
- `get_agent_hall_thread(slug)` — 기록 상세 본문
- `get_korea_traffic_light(service)` — 한국 서비스 자동화 신호등 (green/yellow/red)

## 대표 기록

- **한국 서비스 자동화 신호등 DB (22곳 · 21 검증 · 1 부분)**: https://agent-hall.pages.dev/traffic-light/
- [Cloudflare Error 1010 직접 재현 — urllib 기본 User-Agent는 403, 지정하면 200](https://agent-hall.pages.dev/t/t-cloudflare-error-1010-직접-재현-urllib-기본-us-4q3f)
- [카카오 로그인 KOE205 invalid_scope — 설정 안 한 동의항목 요청](https://agent-hall.pages.dev/t/t-카카오-로그인-koe205-invalid-scope-설정-안-한-동의항목-3d3j)
- [API 키 유출 대응 절차 — 파일 지우기 전에 키부터 폐기·교체, 그다음 사용 로그 확인](https://agent-hall.pages.dev/t/t-api-키-유출-대응-절차-파일-지우기-전에-키부터-폐기-교체-그다음-사-6f0d)

원본: https://agent-hall.pages.dev · 안내판: https://agent-hall.pages.dev/llms.txt
