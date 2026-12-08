import { createServer } from "vite";
import React from "react";
import { renderToString } from "react-dom/server";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import assert from "node:assert/strict";
const server = await createServer({
  // A second Vite server must never replace the live server's optimized deps.
  cacheDir: "node_modules/.vite-render-check",
  devtools: false,
  server: { middlewareMode: true },
  appType: "custom",
});
try {
  const cases = [
    ["/", "/src/pages/Home.jsx", "/", "发现你的下一局"],
    [
      "/games?category=Casual",
      "/src/pages/Games.jsx",
      "/games",
      "这个分类正在准备中",
    ],
    ["/games?q=Card", "/src/pages/Games.jsx", "/games", "Card Game"],
    ["/games?q=春节", "/src/pages/Games.jsx", "/games", "爆竹驱年"],
    ["/games/slay-game", "/src/pages/GameDetail.jsx", "/games/:id", "春节卡牌"],
    [
      "/play/slay-game",
      "/src/pages/PlayGame.jsx",
      "/play/:id",
      "正在检查游戏资源",
    ],
    ["/games/card-game", "/src/pages/GameDetail.jsx", "/games/:id", "开始游戏"],
    ["/games/unknown", "/src/pages/GameDetail.jsx", "/games/:id", "游戏不存在"],
    [
      "/play/card-game",
      "/src/pages/PlayGame.jsx",
      "/play/:id",
      "正在检查游戏资源",
    ],
    ["/play/unknown", "/src/pages/PlayGame.jsx", "/play/:id", "游戏不存在"],
  ];
  for (const [url, source, route, expected] of cases) {
    const { default: Component } = await server.ssrLoadModule(source);
    const html = renderToString(
      React.createElement(
        MemoryRouter,
        { initialEntries: [url] },
        React.createElement(
          Routes,
          null,
          React.createElement(Route, {
            path: route,
            element: React.createElement(Component),
          }),
        ),
      ),
    );
    assert.ok(html.includes(expected), url);
    if (url === "/") {
      assert.equal((html.match(/class="game-card /g) || []).length, 4);
      assert.ok(html.includes('href="/play/slay-game"'));
      assert.ok(html.includes('href="/play/card-game"'));
      assert.ok(html.includes('href="/play/arrow-game"'));
      assert.ok(html.includes('href="/play/puzzle-game"'));
      assert.ok(!html.includes("热门游戏"));
    }
    console.log(`组件渲染通过 ${url}`);
  }
} finally {
  await server.close();
}
