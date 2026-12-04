#!/usr/bin/env node
// Local copy of the pre-submission checks. No dependencies. Exit 0 = pass, 1 = fail.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const json = (p) => { try { return JSON.parse(read(p)); } catch (e) { fails.push(`${p}: invalid JSON (${e.message})`); return null; } };

// README
check(existsSync(join(ROOT, "README.md")), "README.md missing");
if (existsSync(join(ROOT, "README.md"))) {
  const words = read("README.md").split(/\s+/).filter(Boolean).length;
  check(words >= 40, `README.md has ${words} words (need >= 40)`);
}
// LICENSE
check(["LICENSE", "LICENSE.md", "LICENSE.txt"].some((f) => existsSync(join(ROOT, f))), "LICENSE missing");

// plugin.json
const pj = json(".claude-plugin/plugin.json");
if (pj) {
  for (const k of ["name", "version", "description"]) check(typeof pj[k] === "string" && pj[k].trim(), `plugin.json: ${k} required`);
  check(/^\d+\.\d+\.\d+$/.test(pj.version ?? ""), `plugin.json: version must be pinned x.y.z (got ${pj.version})`);
  check(pj.author && typeof pj.author.name === "string", "plugin.json: author.name required");
}
// marketplace.json versions pinned
if (existsSync(join(ROOT, ".claude-plugin/marketplace.json"))) {
  const mj = json(".claude-plugin/marketplace.json");
  for (const p of mj?.plugins ?? []) check(/^\d+\.\d+\.\d+$/.test(p.version ?? ""), `marketplace.json: ${p.name} version must be pinned`);
}
// MCP urls
const mcp = json(".mcp.json");
const servers = mcp?.mcpServers ?? {};
check(Object.keys(servers).length > 0, ".mcp.json: no servers");
for (const [name, s] of Object.entries(servers)) {
  if (s.url !== undefined) check(/^https:\/\//.test(s.url), `.mcp.json: ${name} url must be https (${s.url})`);
  check(!s.headers && !s.env, `.mcp.json: ${name} must carry no headers or env`);
}
// skill frontmatter
const skillsDir = join(ROOT, "skills");
check(existsSync(skillsDir), "skills/ missing");
if (existsSync(skillsDir)) {
  for (const d of readdirSync(skillsDir)) {
    const f = join(skillsDir, d, "SKILL.md");
    if (!existsSync(f)) { fails.push(`skills/${d}: SKILL.md missing`); continue; }
    const m = readFileSync(f, "utf8").match(/^---\n([\s\S]*?)\n---/);
    check(m && /^name:\s*\S+/m.test(m[1]) && /^description:\s*\S+/m.test(m[1]), `skills/${d}/SKILL.md: frontmatter needs name and description`);
  }
}
// credentials + non-https URLs + version ranges across all files
const SECRET = [/sk-[A-Za-z0-9_-]{16,}/, /Bearer\s+[A-Za-z0-9._-]{12,}/, /(api[_-]?key|secret|token|password)["']?\s*[:=]\s*["'][^"']{8,}["']/i, /AKIA[0-9A-Z]{16}/, /ghp_[A-Za-z0-9]{20,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/];
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  if (n === ".git" || n === "node_modules") return [];
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
for (const f of walk(ROOT)) {
  const rel = relative(ROOT, f);
  if (rel === "scripts/check.mjs") continue;
  const t = readFileSync(f, "utf8");
  for (const re of SECRET) check(!re.test(t), `${rel}: looks like a credential (${re})`);
  for (const u of t.match(/\bhttp:\/\/[^\s"')]+/g) ?? []) check(false, `${rel}: non-https URL ${u}`);
}
if (pj) check(!/[\^~*><]/.test(pj.version ?? ""), "plugin.json: version range not allowed");

if (fails.length) { console.error(`FAIL (${fails.length})\n- ` + fails.join("\n- ")); process.exit(1); }
console.log("OK: all plugin checks passed");
