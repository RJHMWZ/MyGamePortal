import assert from "node:assert/strict";

// Check the actual dev-server module graph, including versioned prebundles.
// HTML routes alone cannot detect a missing React module that causes a white page.
const base = process.argv[2] || "http://localhost:5173";
const pending = ["/src/main.jsx"];
const visited = new Set();
while (pending.length) {
  const url = new URL(pending.shift(), base);
  if (visited.has(url.href)) continue;
  visited.add(url.href);
  const response = await fetch(url);
  assert.equal(response.status, 200, `前端模块加载失败：${url.href}`);
  const body = await response.text();
  assert.doesNotMatch(response.headers.get("content-type") || "", /text\/html/, url.href);
  for (const match of body.matchAll(/(?:import|export)\s*(?:[^"'();]*?\sfrom\s*)?["']([^"']+)["']/g)) {
    const specifier = match[1];
    if (!specifier.startsWith("/") && !specifier.startsWith(".")) continue;
    const dependency = new URL(specifier, url);
    if (dependency.origin === url.origin) pending.push(dependency.href);
  }
}
console.log(`前端依赖链检查通过：${visited.size} 个模块均返回 200，未出现 504 或 HTML 回退。`);
