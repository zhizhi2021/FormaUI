import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const child = spawn(process.execPath, [fileURLToPath(new URL("./server.mjs", import.meta.url))], {
  cwd: fileURLToPath(new URL(".", import.meta.url)),
  stdio: ["pipe", "pipe", "inherit"]
});
const exit = once(child, "exit");
const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
const timer = setTimeout(() => child.kill(), 20000);
let id = 0;

async function exchange(payload, expectedId, errorCode) {
  child.stdin.write(payload + "\n");
  const line = await lines.next();
  assert.equal(line.done, false, "Server stopped or timed out");
  const response = JSON.parse(line.value);
  assert.equal(response.jsonrpc, "2.0");
  assert.equal(response.id, expectedId);
  assert.equal(response.error?.code, errorCode, JSON.stringify(response.error));
  assert.equal("result" in response, errorCode === undefined);
  return response.result;
}
function rpc(method, params = {}, errorCode) {
  return exchange(JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }), id, errorCode);
}
async function call(name, args = {}) {
  const result = await rpc("tools/call", { name, arguments: args });
  assert.equal(result.isError, false);
  assert.equal(result.content[0].type, "text");
  return JSON.parse(result.content[0].text);
}

try {
  const init = await rpc("initialize", { protocolVersion: "2025-06-18",
    capabilities: {}, clientInfo: { name: "forma-tests", version: "1" } });
  assert.equal(init.protocolVersion, "2025-06-18");
  assert.ok(init.capabilities.tools && init.capabilities.resources && init.serverInfo.version);
  child.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\r\n');
  assert.deepEqual(await rpc("ping"), {});
  const { tools } = await rpc("tools/list");
  assert.deepEqual(tools.map(t => t.name).sort(), [
    "audit_forma_code", "get_component", "get_tokens", "list_components", "list_illustrations", "search_components"
  ]);
  assert.ok(tools.every(t => t.inputSchema.type === "object" && t.description));
  const { resources } = await rpc("resources/list");
  assert.equal(resources.length, 3);
  async function resource(uri) {
    const { contents: [item] } = await rpc("resources/read", { uri });
    assert.equal(item.uri, uri);
    assert.equal(item.mimeType, resources.find(r => r.uri === uri).mimeType);
    return item.text;
  }
  assert.equal(await resource("forma://tokens"), read("src/styles/globals.css"));
  assert.equal(await resource("forma://skill"), read("skills/forma-glacier-mono/SKILL.md"));
  const all = await call("list_components");
  assert.deepEqual(JSON.parse(await resource("forma://catalog")), all);
  assert.equal(all.length, 109);
  const docs = read("skills/forma-glacier-mono/references/components.md");
  const documented = [...docs.matchAll(/^- `(\w+)` — /gm)].map(m => m[1]);
  assert.deepEqual(documented.sort(), [...all.map(e => e.name), "useFormaTheme", "useFormaToast"].sort());
  assert.ok(all.every(e => e.props.length && e.types.includes(e.name + "Props")));
  const forms = await call("list_components", { category: "forms", limit: 2 });
  assert.equal(forms.length, 2);
  assert.ok(forms.every(e => e.category === "forms"));
  for (const [query, name] of [["pillbutton", "PillButton"], ["leadingIcon", "FlatInput"],
    ["BarDatum", "PillBarChart"], ["transient toast", "FlatToastViewport"]])
    assert.ok((await call("search_components", { query })).some(e => e.name === name));
  const avatar = await call("get_component", { name: "FlatAvatar" });
  assert.equal(avatar.path, "src/components/forma/SculptedAvatarStack.tsx");
  assert.equal(avatar.source, read(avatar.path));
  assert.match(avatar.import, /import \{ FlatAvatar \}/);
  assert.match(avatar.signature, /interface FlatAvatarProps/);
  assert.ok(!("source" in await call("get_component", { name: "FormaGrid", includeSource: false })));
  const tokens = await call("get_tokens");
  assert.equal(tokens.colors.FORMA_PALETTE.glacier.light.accent, "#2563EB");
  assert.equal(tokens.colors.DEFAULT_SWATCHES.length, 10);
  assert.equal(tokens.colors.DEFAULT_SWATCHES[2], "#0EA5E9");
  assert.equal(tokens.radius["@theme inline"]["--radius-card-lg"], "28px");
  assert.ok(tokens.motion["@theme inline"]["--ease-spring"]);
  assert.deepEqual(await call("get_tokens", { section: "promo" }), { promo: tokens.promo });
  assert.equal(tokens.promo["@theme inline"]["--color-mint"], "var(--mint)");
  const scenes = await call("list_illustrations");
  assert.equal(new Set(scenes.map(s => s.name)).size, 12);
  assert.ok(scenes.every(s => s.description && s.jsx.includes('name="' + s.name + '"')));
  const audit = code => call("audit_forma_code", { code });
  assert.deepEqual(await audit('<div className="bg-surface shadow-none motion-safe:transition-transform" />'),
    { ok: true, violations: [] });
  const bad = await audit('<div className="shadow-sm shadow-md shadow-lg shadow-xl shadow-2xl bg-gradient-to-r backdrop-blur transition-all transition-colors motion-safe:transition-transform text-[#abc]" />');
  assert.equal(bad.ok, false);
  assert.equal(bad.violations.length, 10);
  assert.ok(bad.violations.every(v => v.line === 1 && v.column && v.fix));
  assert.equal((await audit("a { background: linear-gradient(red,blue), radial-gradient(red,blue); }")).violations.length, 2);
  await rpc("tools/call", { name: "list_components", arguments: { limit: -1 } }, -32602);
  await rpc("resources/read", { uri: "file:///unknown" }, -32002);
  await rpc("unknown", {}, -32601);
  await exchange("{", null, -32700);
  assert.deepEqual(await rpc("ping"), {});
  assert.equal((await rpc("initialize", { protocolVersion: "unknown" })).protocolVersion, "2025-11-25");
  child.stdin.end();
  assert.deepEqual(await exit, [0, null]);
  console.log("PASS: MCP lifecycle, 3 resources, 6 tools, 109 components, 12 scenes, audits and error recovery");
} finally {
  clearTimeout(timer);
  if (child.exitCode === null) child.kill();
}
