// The pretend AI: an Advisor who writes down what he says, by a script; everything else gets an empty answer. No real AI anywhere.
import http from "node:http"; import fs from "node:fs";
const LOG = "/tmp/play-ai.jsonl"; fs.writeFileSync(LOG, "");
const SAID = JSON.parse(fs.readFileSync("/home/claude/t/play/said.json", "utf8"));
http.createServer((q, r) => { let b = ""; q.on("data", (c) => (b += c)); q.on("end", () => {
  r.setHeader("Access-Control-Allow-Origin", "*"); r.setHeader("Access-Control-Allow-Headers", "*"); if (q.method === "OPTIONS") return r.end();
  if (q.url.endsWith("/models")) return r.end(JSON.stringify({ data: [{ id: "pretend" }] }));
  const body = JSON.parse(b || "{}"), last = [...(body.messages || [])].reverse().find((m) => m.role === "user"), text = typeof last?.content === "string" ? last.content : JSON.stringify(last?.content || ""), tool = body.tools?.[0]?.function?.name || body.response_format?.json_schema?.name || "";
  const hit = SAID.filter(([said]) => text.includes(said)).at(-1), jump = JSON.stringify(body.tools || body.response_format || "").includes("stopDate"), plan = jump ? JSON.parse(fs.readFileSync("/tmp/play-jump.json", "utf8")) : null, reply = jump ? JSON.stringify(plan) : tool && !hit ? "{}" : hit ? `Done.\n${hit[1].join("\n")}` : "All right.";
  fs.appendFileSync(LOG, JSON.stringify({ tool, stream: Boolean(body.stream), chars: JSON.stringify(body.messages || []).length, last: text.slice(-160), reply: reply.slice(0, 200), system: (body.messages || []).filter((m) => m.role === "system").map((m) => m.content).join("\n") }) + "\n");
  if (body.stream) { r.setHeader("Content-Type", "text/event-stream"); r.write(`data: ${JSON.stringify({ choices: [{ index: 0, delta: { content: reply } }] })}\n\n`); r.write(`data: ${JSON.stringify({ choices: [{ index: 0, delta: {}, finish_reason: "stop" }] })}\n\n`); return r.end("data: [DONE]\n\n"); }
  r.setHeader("Content-Type", "application/json"); r.end(JSON.stringify({ choices: [{ index: 0, finish_reason: tool && body.tools && !hit ? "tool_calls" : "stop", message: tool && body.tools && !hit ? { role: "assistant", content: null, tool_calls: [{ id: "a", type: "function", function: { name: jump ? body.tools.map((t) => t.function).find((f) => JSON.stringify(f).includes("stopDate")).name : tool, arguments: jump ? reply : "{}" } }] } : { role: "assistant", content: reply } }], usage: {} }));
}); }).listen(5300, "127.0.0.1");
