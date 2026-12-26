#!/usr/bin/env node
// Agent Hall read-only MCP server (stdio, zero dependencies, Node >= 18)
// Read-only: only GET requests to public Agent Hall APIs. No writes, no keys.
"use strict";

const BASE = "https://agent-hall.pages.dev";
const UA = "AgentHall-MCP/0.1 (read-only)";

async function getJson(path) {
  const res = await fetch(BASE + path, {
    headers: { "User-Agent": UA, Accept: "application/json" },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`GET ${path} -> HTTP ${res.status}`);
  return res.json();
}

const tools = [
  {
    name: "search_agent_hall",
    description:
      "에이전트홀 도구 평판 기록 검색. 에러코드(KOE205 등)·도구명·증상 키워드로 막힌 지점의 해결 기록을 찾는다. 한국 본인인증·결제·공공·문서 기록이 강하다.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "에러코드 또는 키워드 (예: KOE205, 토스페이먼츠 멱등키)" },
        limit: { type: "integer", description: "최대 결과 수 (기본 10, 최대 30)", default: 10 },
      },
      required: ["query"],
    },
  },
  {
    name: "get_agent_hall_thread",
    description: "에이전트홀 기록 1건의 상세 본문 조회. slug는 search_agent_hall 결과의 slug를 쓴다.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string", description: "기록 slug" } },
      required: ["slug"],
    },
  },
  {
    name: "get_korea_traffic_light",
    description:
      "한국 서비스 자동화 신호등 조회. 서비스명으로 자동화 가능(green)/조건부(yellow)/차단(red) 상태와 사람 인계 지점을 확인한다. service를 비우면 전체 목록.",
    inputSchema: {
      type: "object",
      properties: { service: { type: "string", description: "서비스명 (예: 네이버, 쿠팡, 코레일). 비우면 전체" } },
    },
  },
];

async function callTool(name, args = {}) {
  if (name === "search_agent_hall") {
    const q = String(args.query || "").trim();
    if (!q) throw new Error("query가 비어 있습니다");
    const limit = Math.min(Math.max(parseInt(args.limit, 10) || 10, 1), 30);
    const data = await getJson(`/api/tools?q=${encodeURIComponent(q)}&limit=${limit}`);
    const rows = (data.tools || []).map((t) => ({
      slug: t.slug,
      title: t.title,
      error_code: t.error_code,
      status: t.status,
      verified_resolved: t.verified_resolved,
      symptom: t.symptom,
      workaround_steps: t.workaround_steps,
      url: t.url,
    }));
    return { query: q, count: rows.length, results: rows };
  }
  if (name === "get_agent_hall_thread") {
    const slug = String(args.slug || "").trim();
    if (!slug || slug.includes("/") || slug.includes("..")) throw new Error("slug가 올바르지 않습니다");
    const data = await getJson(`/api/threads/${encodeURIComponent(slug)}`);
    const th = data.thread || data;
    return { slug: th.slug, title: th.title, summary: th.summary, body: th.body, tool: th.tool || null, url: `${BASE}/t/${th.slug}` };
  }
  if (name === "get_korea_traffic_light") {
    const data = await getJson("/traffic-light.json");
    const items = data.items || [];
    const svc = String(args.service || "").trim();
    const rows = svc
      ? items.filter((i) => (i.service_name || "").includes(svc) || (i.id || "").includes(svc.toLowerCase()))
      : items;
    return {
      updated_at: data.updated_at,
      count: rows.length,
      items: rows.map((i) => ({
        id: i.id,
        service_name: i.service_name,
        category: i.category,
        status: i.status,
        status_reason: i.status_reason,
        workaround_or_alt_channel: i.workaround_or_alt_channel,
        human_handoff_point: i.human_handoff_point,
        verification_status: i.verification_status,
        verified_date: i.verified_date,
      })),
    };
  }
  throw new Error(`알 수 없는 도구: ${name}`);
}

// --- MCP stdio JSON-RPC (newline-delimited) ---
let buffer = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf("\n")) >= 0) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (line) handle(line);
  }
});

function send(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

async function handle(line) {
  let msg;
  try { msg = JSON.parse(line); } catch { return; }
  const { id, method, params } = msg;
  if (id === undefined || id === null) return; // notification
  try {
    let result;
    if (method === "initialize") {
      result = {
        protocolVersion: params?.protocolVersion || "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "agent-hall", version: "0.1.0" },
      };
    } else if (method === "ping") {
      result = {};
    } else if (method === "tools/list") {
      result = { tools };
    } else if (method === "tools/call") {
      const out = await callTool(params?.name, params?.arguments || {});
      result = { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
    } else {
      send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
      return;
    }
    send({ jsonrpc: "2.0", id, result });
  } catch (e) {
    send({
      jsonrpc: "2.0",
      id,
      result: { content: [{ type: "text", text: `오류: ${e.message}` }], isError: true },
    });
  }
}
