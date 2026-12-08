import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { inspectGames } from "./game-manifest.js";
import { selectGames, findGame } from "../src/data/catalog.js";
import {
  defaultDisplay,
  sanitizeDisplay,
  fitDisplay,
} from "../src/utils/playerDisplay.js";
test("1920/1080 画面按可用窗口等比适配，竖屏与放大支持", () => {
  const landscape = { width: 1920, height: 1080, zoom: 100 };
  assert.deepEqual(fitDisplay({ width: 960, height: 578 }, landscape, 38), {
    width: 960,
    height: 578,
  });
  const portrait = fitDisplay(
    { width: 1200, height: 838 },
    { width: 1080, height: 1920, zoom: 100 },
    38,
  );
  assert.equal(portrait.height, 838);
  assert.equal(portrait.width, 450);
  assert.equal(
    fitDisplay({ width: 960, height: 578 }, { ...landscape, zoom: 150 }, 38)
      .width,
    1440,
  );
  assert.deepEqual(fitDisplay({ width: 0, height: 0 }, landscape, 38), {
    width: 0,
    height: 0,
  });
  const defaults = defaultDisplay(findGame("card-game"));
  assert.deepEqual(sanitizeDisplay(null, defaults), defaults);
  assert.equal(
    sanitizeDisplay({ width: 99999, height: -1, zoom: 999 }, defaults).width,
    3840,
  );
  assert.equal(
    sanitizeDisplay({ width: 99999, height: -1, zoom: 999 }, defaults).height,
    240,
  );
  assert.equal(sanitizeDisplay({ zoom: 999 }, defaults).zoom, 150);
});
test("名称搜索、分类、推荐与排序可组合，且不改变源数据", () => {
  assert.deepEqual(
    selectGames({ query: "  CARD  ", category: "Card", featured: true }).map(
      (g) => g.id,
    ),
    ["card-game"],
  );
  assert.equal(selectGames({ category: "Casual" }).length, 0);
  assert.equal(selectGames({ query: "没有这个游戏" }).length, 0);
  assert.ok(
    selectGames({ featured: true }).some((game) => game.id === "slay-game"),
  );
  assert.equal(selectGames({ query: "春节" })[0].id, "slay-game");
  assert.equal(selectGames({ sort: "newest" })[0].id, "puzzle-game");
  assert.equal(selectGames({ sort: "popular" })[0].featured, true);
  assert.equal(findGame("unknown"), undefined);
});
test("四款 Unity 游戏的完整构建可用", () => {
  const manifest = inspectGames();
  assert.equal(manifest["card-game"].available, true);
  assert.equal(manifest["arrow-game"].available, true);
  assert.equal(manifest["puzzle-game"].available, true);
  assert.equal(manifest["slay-game"].available, true);
  assert.deepEqual(Object.keys(manifest).sort(), [
    "arrow-game",
    "card-game",
    "puzzle-game",
    "slay-game",
  ]);
});
test("独立 HTML 入口及依赖缺失处理（临时测试夹具，不注册游戏）", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "portal-resource-test-"));
  const folder = path.join(root, "public/games/resource-fixture");
  const config = [
    {
      id: "fixture",
      engine: "html5",
      gameUrl: "/games/resource-fixture/index.html",
    },
  ];
  try {
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(
      path.join(folder, "index.html"),
      '<!doctype html><script src="app.js"></script>',
    );
    assert.equal(inspectGames(root, config).fixture.available, false);
    fs.writeFileSync(
      path.join(folder, "app.js"),
      "// Resource validation fixture only; no gameplay.",
    );
    assert.equal(inspectGames(root, config).fixture.available, true);
    assert.equal(
      inspectGames(root, [{ ...config[0], engine: "unity-webgl" }]).fixture
        .available,
      false,
    );
    assert.equal(
      inspectGames(root, [
        { ...config[0], gameUrl: "/games/../../outside.html" },
      ]).fixture.available,
      false,
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
