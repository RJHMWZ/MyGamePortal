import assert from "node:assert/strict";
import { catalog } from "../src/data/catalog.js";
const base = process.argv[2] || "http://localhost:5173";
for (const route of [
  "/",
  "/games",
  "/games?category=Card&q=Card",
  "/games/card-game",
  "/games/arrow-game",
  "/play/card-game",
  "/play/arrow-game",
  "/play/not-a-game",
  ...catalog.flatMap((game) => [`/games/${game.id}`, `/play/${game.id}`]),
]) {
  const response = await fetch(new URL(route, base));
  assert.equal(response.status, 200, route);
  assert.match(await response.text(), /MyGamePortal/, route);
}
const response = await fetch(new URL("/game-manifest.json", base));
assert.equal(response.status, 200);
const manifest = await response.json();
for (const { id } of catalog) {
  assert.equal(manifest[id].available, true);
  for (const resource of manifest[id].resources) {
    const asset = await fetch(new URL(resource, base), { method: "HEAD" });
    assert.equal(asset.status, 200, resource);
    assert.doesNotMatch(
      asset.headers.get("content-type") || "",
      /text\/html/,
      resource,
    );
    assert.ok(Number(asset.headers.get("content-length")) > 0, resource);
  }
}
assert.deepEqual(
  Object.keys(manifest).sort(),
  catalog.map((game) => game.id).sort(),
);
console.log(
  `HTTP 验证通过：门户及所有游戏详情/运行路由、资源清单与 ${catalog.length} 套完整 Unity 资源。此检查不替代浏览器实机试玩。`,
);
