#!/usr/bin/env node
import { readFileSync, readdirSync } from "node:fs";
import { createInterface } from "node:readline";
import { once } from "node:events";

const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const dir = "src/components/forma/";
const skill = "skills/forma-glacier-mono/";
const cssPath = "src/styles/globals.css";
const categories = ["foundations", "sculpted", "forms", "data", "navigation", "overlays", "media", "rewards"];
const versions = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const serverInfo = { name: "forma-mcp", version: JSON.parse(read("package.json")).version };

function tool(name, description, properties = {}, required = []) {
  return { name, description, inputSchema: { type: "object", properties, required, additionalProperties: false } };
}
const string = { type: "string", minLength: 1 };
const tools = [
  tool("list_components", "Browse public Forma React components by category.", {
    category: { type: "string", enum: [...categories, "all"], default: "all" },
    limit: { type: "integer", minimum: 1 }
  }),
  tool("search_components", "Find components by name, local prop, export or description.", { query: string }, ["query"]),
  tool("get_component", "Read a named component's import, props, module exports and optional TSX.", {
    name: string, includeSource: { type: "boolean", default: true }
  }, ["name"]),
  tool("get_tokens", "Read CSS token values by selector and Tailwind mappings.", {
    section: { type: "string", enum: ["colors", "promo", "radius", "motion", "all"], default: "all" }
  }),
  tool("list_illustrations", "List FormaIllustration scenes and ready-to-use JSX."),
  tool("audit_forma_code", "Check literal JSX and CSS for Forma flatness, palette and motion violations.", { code: string }, ["code"])
];
const resources = [
  { uri: "forma://catalog", name: "Forma components", mimeType: "application/json" },
  { uri: "forma://tokens", name: "Forma global styles", mimeType: "text/css" },
  { uri: "forma://skill", name: "Forma agent skill", mimeType: "text/markdown" }
];

// Follow the repository's named re-exports. Only read files enumerated locally.
function catalog() {
  const docs = new Map();
  for (const group of read(skill + "references/components.md").split(/^## /m)) {
    const category = group.split(/\r?\n/, 1)[0];
    if (!categories.includes(category)) continue;
    for (const [, name, description] of group.matchAll(/^- `(\w+)` — (.+)$/gm))
      docs.set(name, { category, description });
  }
  const files = new Map();
  for (const file of readdirSync(new URL(dir, root))) {
    if (file.endsWith(".tsx")) files.set(file.slice(0, -4), read(dir + file));
  }
  const modules = new Map();
  for (const [, type, names, file] of read(dir + "index.ts").matchAll(/export\s+(type\s+)?\{([^}]+)\}\s+from\s+["']\.\/([\w-]+)["']/g)) {
    if (!files.has(file)) continue;
    if (!modules.has(file)) modules.set(file, { exports: [], types: [] });
    const target = modules.get(file);
    target[type ? "types" : "exports"].push(...names.split(",").map(s => s.trim()).filter(Boolean));
  }
  const entries = [];
  for (const [file, api] of modules) {
    const source = files.get(file);
    for (const name of api.exports.filter(n => /^[A-Z]/.test(n) && /[a-z]/.test(n))) {
      const signature = source.match(new RegExp("export interface " + name + "Props\\b[^{]*\\{[\\s\\S]*?\\n\\}"))?.[0] ?? "";
      const props = [...signature.matchAll(/^\s+(\w+)\??:/gm)].map(m => m[1]);
      const info = docs.get(name) ?? { category: "foundations", description: name.replace(/([a-z])([A-Z])/g, "$1 $2") };
      entries.push({ name, ...info, path: dir + file + ".tsx", props, ...api, signature, source });
    }
  }
  return entries;
}

function tokens(section = "all") {
  const result = {};
  for (const [, selector, block] of read(cssPath).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const [, key, value] of block.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
      const group = /^--(?:color-)?(?:promo|gold|mint|violet)\b/.test(key) ? "promo"
        : key.startsWith("--radius-") ? "radius" : key.startsWith("--ease-") ? "motion"
        : key.startsWith("--color-") || value.startsWith("rgb(") ? "colors" : null;
      if (!group || (section !== "all" && section !== group)) continue;
      const scope = selector.split(";").at(-1).trim().replace(/\s+/g, " ");
      ((result[group] ??= {})[scope] ??= {})[key] = value;
    }
  }
  if (result.colors) {
    const palette = {};
    let accent, mode;
    const source = read("src/styles/palette.ts");
    const hex = rgb => "#" + rgb.split(",").map(x => Number(x).toString(16).padStart(2, "0")).join("").toUpperCase();
    for (const line of source.split(/\r?\n/)) {
      const heading = line.match(/^\s*(glacier|mono|light|dark): \{/);
      if (heading) {
        if (["mono", "glacier"].includes(heading[1])) accent = heading[1];
        else mode = heading[1];
      }
      const match = line.match(/(\w+): toHex\(([\d, ]+)\)/);
      if (match) ((palette[accent] ??= {})[mode] ??= {})[match[1]] = hex(match[2]);
    }
    result.colors.FORMA_PALETTE = palette;
    const swatches = source.match(/DEFAULT_SWATCHES\s*=\s*\[([^\]]*)\]/)?.[1] ?? "";
    const values = /FORMA_PALETTE\.(\w+)\.(\w+)\.(\w+)|toHex\(([\d, ]+)\)/g;
    result.colors.DEFAULT_SWATCHES = Array.from(swatches.matchAll(values),
      ([, accent, theme, key, rgb]) => rgb ? hex(rgb) : palette[accent][theme][key]);
  }
  return result;
}

function illustrations() {
  const array = read(dir + "FormaIllustration.tsx").split("export const FORMA_ILLUSTRATION_CATALOG")[1].split("];")[0];
  return [...array.matchAll(/\{([^{}]+)\}/g)].map(([, block]) => {
    const scene = Object.fromEntries([...block.matchAll(/(\w+):\s*("(?:\\.|[^"\\])*")/g)].map(m => [m[1], JSON.parse(m[2])]));
    return { ...scene, jsx: '<FormaIllustration name="' + scene.name + '" />' };
  });
}

const checks = [
  ["shadow", /\bshadow-(?:sm|md|lg|xl|2xl)\b|\bbox-shadow\s*:\s*(?!\s*none\b)\S/gi, "Separate layers with bg-surface-2 or a token border."],
  ["gradient", /\bbg-(?:gradient|linear|radial|conic)\b|\b(?:linear|radial|conic)-gradient\s*\(/gi, "Choose a solid semantic surface."],
  ["blur", /\bbackdrop-blur\b(?!-none)|backdrop(?:-filter|Filter)\s*:\s*['"]?blur\(/gi, "Use bg-scrim on the dialog backdrop."],
  ["hex", /#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b/gi, "Use a semantic variable such as var(--accent) outside palette definitions."],
  ["transition-all", /\btransition-all\b|\btransition\s*:\s*all\b/g, "List only changed properties under motion-safe."]
];

function audit(code) {
  const violations = [];
  const clean = code.replace(/\/\*[\s\S]*?\*\//g, s => s.replace(/[^\n]/g, " "));
  function report(rule, match, index, fix) {
    violations.push({ rule, match, index, fix });
  }
  for (const [rule, pattern, fix] of checks) {
    for (const m of clean.matchAll(pattern)) {
      if (rule === "hex" && (/(?:href|id)=["']$/i.test(clean.slice(Math.max(0, m.index - 6), m.index)) ||
          /^#[\da-f]+\s*\{/i.test(clean.slice(m.index, m.index + 80)))) continue;
      report(rule, m[0], m.index, fix);
    }
  }
  // Scope conflicts to a single quoted class list to avoid pairing unrelated elements.
  const lists = [...clean.matchAll(/"[^"]*"|'[^']*'|`[^`]*`/g)];
  if (!lists.length) lists.push({ 0: clean, index: 0 });
  for (const list of lists) {
    const classes = list[0].replace(/["'`]/g, " ");
    const colors = classes.match(/(?:^|\s)(?!(?:[\w-]+:)*motion-(?:safe|reduce):)(?:[\w-]+:)*transition-colors\b/);
    if (colors && /\bmotion-safe:transition-transform\b/.test(classes))
      report("transition-conflict", "transition-colors", list.index + colors.index + colors[0].indexOf("transition-colors"),
        "Combine into motion-safe:transition-[color,background-color,border-color,transform].");
  }
  const lines = clean.split("\n");
  let line = 1, offset = 0;
  for (const v of violations.sort((a, b) => a.index - b.index)) {
    while (offset + lines[line - 1].length < v.index) offset += lines[line++ - 1].length + 1;
    v.line = line;
    v.column = v.index - offset + 1;
    delete v.index;
  }
  return { ok: violations.length === 0, violations };
}

function summary({ source, signature, ...metadata }) {
  return metadata;
}

function run(name, args) {
  if (name === "get_tokens") return tokens(args.section);
  if (name === "audit_forma_code") return audit(args.code);
  if (name === "list_illustrations") return illustrations();
  const entries = catalog();
  if (name === "list_components")
    return entries.filter(e => !args.category || args.category === "all" || e.category === args.category)
      .slice(0, args.limit).map(summary);
  if (name === "search_components") {
    const q = args.query.trim().toLowerCase();
    return entries.filter(e => [e.name, e.description, ...e.props, ...e.exports, ...e.types]
      .some(value => value.toLowerCase().includes(q))).map(summary);
  }
  const entry = entries.find(e => e.name.toLowerCase() === args.name.trim().toLowerCase());
  if (!entry) return null;
  const { source, ...info } = entry;
  return { ...info, import: 'import { ' + entry.name + ' } from "./components/forma";',
    ...(args.includeSource === false ? {} : { source }) };
}

const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
function valid(schema, args) {
  if (!object(args) || !schema.required.every(key => Object.hasOwn(args, key))) return false;
  return Object.entries(args).every(([key, value]) => {
    if (!Object.hasOwn(schema.properties, key)) return false;
    const field = schema.properties[key];
    if (field.enum) return field.enum.includes(value);
    if (field.type === "integer") return Number.isSafeInteger(value) && value >= field.minimum;
    return typeof value === field.type && (field.type !== "string" || value.trim().length > 0);
  });
}

const error = (id, code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });
function dispatch(request) {
  if (!object(request) || request.jsonrpc !== "2.0" || typeof request.method !== "string")
    return error(null, -32600, "Invalid Request");
  const { method, id, params = {} } = request;
  if (id === undefined) return; // Includes notifications/initialized and cancellation.
  if (id !== null && !["string", "number"].includes(typeof id)) return error(null, -32600, "Invalid id");
  const reply = result => ({ jsonrpc: "2.0", id, result });
  const invalid = message => error(id, -32602, message);
  if (!object(params)) return invalid("Expected an object");
  switch (method) {
    case "initialize":
      if (typeof params.protocolVersion !== "string") return invalid("Missing protocolVersion");
      return reply({ serverInfo, capabilities: { tools: {}, resources: {} },
        protocolVersion: versions.includes(params.protocolVersion) ? params.protocolVersion : versions[0] });
    case "ping": return reply({});
    case "tools/list": return reply({ tools });
    case "resources/list": return reply({ resources });
    case "resources/read": {
      if (typeof params.uri !== "string") return invalid("Expected resource URI");
      const resource = resources.find(r => r.uri === params.uri);
      if (!resource) return error(id, -32002, "Unknown Forma resource");
      const { uri, mimeType } = resource;
      const text = uri === "forma://catalog" ? JSON.stringify(catalog().map(summary))
        : read(uri === "forma://tokens" ? cssPath : skill + "SKILL.md");
      return reply({ contents: [{ uri, mimeType, text }] });
    }
    case "tools/call": {
      const spec = tools.find(t => t.name === params.name);
      if (!spec) return invalid("Unknown Forma tool");
      const { arguments: args = {} } = params;
      if (!valid(spec.inputSchema, args)) return invalid("Invalid arguments for " + spec.name);
      const data = run(spec.name, args);
      const text = data === null ? "Component not found. Try search_components." : JSON.stringify(data);
      return reply({ content: [{ type: "text", text }], isError: data === null });
    }
    default: return error(id, -32601, "Method not found");
  }
}

// MCP stdio: one UTF-8 JSON object per line. Reserve stdout for protocol messages.
const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
for await (const line of input) {
  if (!line.trim()) continue;
  let request, response;
  try {
    request = JSON.parse(line);
    response = dispatch(request);
  } catch (cause) {
    if (request === undefined) response = error(null, -32700, "Parse error");
    else {
      console.error(cause);
      response = error(request.id ?? null, -32603, "Cannot read Forma repository data");
    }
  }
  if (response && !process.stdout.write(JSON.stringify(response) + "\n")) await once(process.stdout, "drain");
}
