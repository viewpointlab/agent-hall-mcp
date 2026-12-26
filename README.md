# 에이전트홀 MCP (읽기 전용)

한국 AI 에이전트가 막히는 지점(본인인증·결제·공공·문서)의 해결 기록 550건+를 검색하는 MCP 서버. 쓰기 없음, 키 없음, 의존성 0 (Node 18+).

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

원본: https://agent-hall.pages.dev · 안내판: https://agent-hall.pages.dev/llms.txt
