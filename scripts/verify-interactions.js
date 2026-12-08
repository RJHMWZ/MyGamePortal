import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { createServer } from "vite";

// DOM component tests, not a substitute for real browser/WebGL acceptance.
const dom = new JSDOM('<!doctype html><div id="test-root"></div>', {
  url: "http://localhost:5173/",
});
for (const name of [
  "window",
  "document",
  "navigator",
  "HTMLElement",
  "Event",
  "MouseEvent",
  "CompositionEvent",
  "InputEvent",
  "FormData",
  "localStorage",
]) {
  Object.defineProperty(globalThis, name, {
    value: name === "window" ? dom.window : dom.window[name],
    configurable: true,
  });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const runtimeErrors = [];
window.addEventListener("error", (event) => runtimeErrors.push(event.error));
const React = await import("react");
const { act } = React;
const { createRoot } = await import("react-dom/client");
const { MemoryRouter, useLocation } = await import("react-router-dom");
const { loadDisplay, displayStorageKey, defaultDisplay } =
  await import("../src/utils/playerDisplay.js");
const { attachUnityDisplayAdapter } =
  await import("../src/utils/unityDisplayAdapter.js");
const server = await createServer({
  cacheDir: "node_modules/.vite-interaction-check",
  devtools: false,
  server: { middlewareMode: true },
  appType: "custom",
});
const host = document.getElementById("test-root");
let root;
async function mount(element) {
  if (root) await act(() => root.unmount());
  root = createRoot(host);
  await act(() => root.render(element));
}
async function click(element) {
  assert.ok(element, "按钮或链接存在");
  await act(() =>
    element.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }),
    ),
  );
}
async function type(input, value, composing = false) {
  await act(() => {
    Object.getOwnPropertyDescriptor(
      dom.window.HTMLInputElement.prototype,
      "value",
    ).set.call(input, value);
    input.dispatchEvent(
      new InputEvent("input", {
        bubbles: true,
        data: value,
        isComposing: composing,
      }),
    );
  });
}
function Location() {
  const location = useLocation();
  return React.createElement(
    "output",
    { id: "test-location" },
    location.pathname + location.search,
  );
}
try {
  const { default: Header } = await server.ssrLoadModule(
    "/src/components/Header.jsx",
  );
  const { default: Games } = await server.ssrLoadModule("/src/pages/Games.jsx");
  await mount(
    React.createElement(
      MemoryRouter,
      { initialEntries: ["/games?category=Puzzle"] },
      React.createElement(Header),
      React.createElement(Games),
      React.createElement(Location),
    ),
  );
  const active = () =>
    [...host.querySelectorAll("nav a[aria-current='page']")].map(
      (a) => a.textContent,
    );
  assert.deepEqual(active(), ["益智游戏"]);
  await click(
    [...host.querySelectorAll("nav a")].find(
      (a) => a.textContent === "卡牌游戏",
    ),
  );
  assert.deepEqual(active(), ["卡牌游戏"]);
  assert.equal(
    [...host.querySelectorAll(".category-menu button")].some(
      (a) => a.textContent === "休闲游戏",
    ),
    false,
  );
  assert.equal(
    [...host.querySelectorAll("nav a")].some(
      (a) => a.textContent === "休闲游戏",
    ),
    false,
  );
  await click(
    [...host.querySelectorAll(".category-menu button")].find(
      (a) => a.textContent === "益智游戏",
    ),
  );
  assert.deepEqual(active(), ["益智游戏"]);
  await click(
    [...host.querySelectorAll("nav a")].find(
      (a) => a.textContent === "全部游戏",
    ),
  );
  assert.deepEqual(active(), ["全部游戏"]);
  console.log("导航检查通过：顶部与页面内分类同步，仅一个选中项。");

  const input = host.querySelector("input[aria-label='按游戏名称搜索']");
  await act(() =>
    input.dispatchEvent(
      new CompositionEvent("compositionstart", { bubbles: true }),
    ),
  );
  await type(input, "zhong", true);
  assert.equal(input.value, "zhong");
  assert.equal(host.querySelector("#test-location").textContent, "/games");
  await type(input, "中文", true);
  const enter = new dom.window.KeyboardEvent("keydown", {
    key: "Enter",
    isComposing: true,
    bubbles: true,
    cancelable: true,
  });
  await act(() => input.dispatchEvent(enter));
  assert.equal(enter.defaultPrevented, true);
  await act(() =>
    input.dispatchEvent(
      new CompositionEvent("compositionend", { bubbles: true, data: "中文" }),
    ),
  );
  assert.equal(input.value, "中文");
  assert.equal(
    new URL(
      host.querySelector("#test-location").textContent,
      "http://localhost",
    ).searchParams.get("q"),
    "中文",
  );
  await type(input, "Card");
  assert.equal(host.querySelectorAll(".library .game-card").length, 1);
  assert.equal(input.value, "Card");
  await click(host.querySelector(".category-menu button:nth-child(2)"));
  const summary = host.querySelector(".collection-summary");
  assert.equal(
    summary.firstElementChild.textContent,
    "卡牌游戏 · “Card”的搜索结果",
  );
  assert.equal(summary.lastElementChild.textContent, "1 款游戏");
  await click(host.querySelector('button[aria-label="清除搜索"]'));
  assert.equal(
    host.querySelector("#test-location").textContent,
    "/games?category=Card",
  );
  assert.equal(document.activeElement, input);
  assert.equal(input.value, "");
  assert.equal(summary.firstElementChild.textContent, "卡牌游戏");
  assert.equal(summary.lastElementChild.textContent, "2 款游戏");
  assert.equal(host.querySelectorAll(".library .game-card").length, 2);
  console.log("清除搜索检查通过：保留分类与输入框焦点，摘要和结果同步更新。");

  const headerInput = host.querySelector("input[aria-label='搜索游戏']");
  await act(() =>
    headerInput.dispatchEvent(
      new CompositionEvent("compositionstart", { bubbles: true }),
    ),
  );
  await type(headerInput, "youxi", true);
  const headerEnter = new dom.window.KeyboardEvent("keydown", {
    key: "Enter",
    isComposing: true,
    bubbles: true,
    cancelable: true,
  });
  await act(() => headerInput.dispatchEvent(headerEnter));
  assert.equal(headerEnter.defaultPrevented, true);
  await type(headerInput, "游戏", true);
  await act(() =>
    headerInput.dispatchEvent(
      new CompositionEvent("compositionend", { bubbles: true, data: "游戏" }),
    ),
  );
  await click(host.querySelector("button[aria-label='提交搜索']"));
  assert.equal(
    new URL(
      host.querySelector("#test-location").textContent,
      "http://localhost",
    ).searchParams.get("q"),
    "游戏",
  );
  console.log(
    "输入法检查通过：组词不修改 URL，提交汉字后搜索；选词 Enter 不提交表单，英文输入正常。",
  );

  const { default: Home } = await server.ssrLoadModule("/src/pages/Home.jsx");
  await mount(
    React.createElement(MemoryRouter, null, React.createElement(Home)),
  );
  assert.equal(
    host
      .querySelector('.spotlight-screen[data-active="true"] img')
      .getAttribute("src"),
    "/images/gameplay/slay-game-adventure.png",
  );
  assert.equal(
    host.querySelector(".spotlight-tab img").getAttribute("src"),
    "/images/gameplay/slay-game.png",
  );
  await click(host.querySelector('button[aria-label="主推：翻牌整理"]'));
  assert.equal(host.querySelector(".spotlight-title").textContent, "翻牌整理");
  assert.equal(
    host.querySelector(".spotlight-actions .primary").getAttribute("href"),
    "/play/card-game",
  );
  await click(host.querySelector('button[aria-label="推荐 箭头解围"]'));
  assert.equal(host.querySelector(".spotlight-title").textContent, "箭头解围");
  assert.equal(
    host.querySelector(".library-item.is-selected .library-play").getAttribute("href"),
    "/play/arrow-game",
  );
  assert.equal(
    host.querySelectorAll('.spotlight-tab[aria-pressed="true"]').length,
    1,
  );
  assert.equal(
    new Set(
      [
        ...host.querySelectorAll(
          ".spotlight-actions .primary, .home-library .card-cover",
        ),
      ].map((link) => link.getAttribute("href")),
    ).size,
    4,
  );
  assert.ok(host.querySelector('button[aria-label="开启自动切换"]'));
  console.log(
    "主推切换检查通过：标题、开玩入口与其他游戏同步，手动选择停止自动切换。",
  );

  const { default: Settings } = await server.ssrLoadModule(
    "/src/components/PlayerDisplaySettings.jsx",
  );
  let saved = { width: 1920, height: 1080, zoom: 100, stageHeight: 0 };
  function Panel() {
    const [display, setDisplay] = React.useState(saved);
    return React.createElement(Settings, {
      key: `${display.width}-${display.height}`,
      display,
      onChange: (patch) => {
        saved = { ...saved, ...patch };
        setDisplay(saved);
      },
      onReset: () => {
        saved = { width: 1920, height: 1080, zoom: 100, stageHeight: 0 };
        setDisplay(saved);
        return saved;
      },
    });
  }
  await mount(React.createElement(Panel));
  await click(
    [...host.querySelectorAll("button")].find((b) =>
      b.textContent.includes("竖屏"),
    ),
  );
  assert.equal(saved.width, 1080);
  assert.equal(saved.height, 1920);
  await click(
    [...host.querySelectorAll("button")].find((b) =>
      b.textContent.includes("交换"),
    ),
  );
  assert.equal(saved.width, 1920);
  assert.equal(saved.height, 1080);
  const numbers = host.querySelectorAll("input[type=number]");
  await type(numbers[0], "1440");
  await type(numbers[1], "900");
  await act(() =>
    host
      .querySelector("form")
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
  );
  assert.equal(saved.width, 1440);
  assert.equal(saved.height, 900);
  await type(host.querySelector("input[type=range]"), "125");
  assert.equal(saved.zoom, 125);
  await type(host.querySelector("input[type=number]"), "10");
  await act(() =>
    host
      .querySelector("form")
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
  );
  assert.ok(host.querySelector("[role=alert]"));
  assert.equal(saved.width, 1440);
  await click(
    [...host.querySelectorAll("button")].find((b) =>
      b.textContent.includes("恢复本游戏"),
    ),
  );
  assert.equal(saved.width, 1920);
  assert.equal(host.querySelector("input[type=number]").value, "1920");
  const game = { id: "display-test", orientation: "landscape" };
  localStorage.setItem(
    displayStorageKey(game.id),
    JSON.stringify({ ...saved, zoom: 125 }),
  );
  assert.equal(loadDisplay(game).zoom, 125);
  assert.equal(loadDisplay({ ...game, id: "other-game" }).zoom, 100);
  localStorage.setItem(displayStorageKey(game.id), "invalid-json");
  assert.deepEqual(loadDisplay(game), defaultDisplay(game));
  console.log(
    "画面设置检查通过：横竖屏、自定义、无效输入、恢复默认与按游戏存储。",
  );

  const { default: Player } = await server.ssrLoadModule(
    "/src/components/GamePlayer.jsx",
  );
  const actualFetch = globalThis.fetch;
  globalThis.ResizeObserver = class {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {
      this.callback([{ contentRect: { width: 1200, height: 800 } }]);
    }
    disconnect() {}
  };
  globalThis.fetch = async (url) =>
    String(url).includes("game-manifest.json")
      ? new Response(
          JSON.stringify({
            "player-fixture": { available: true, resources: [] },
          }),
          { headers: { "content-type": "application/json" } },
        )
      : new Response(
          "<!doctype html><html><body>Resource test fixture only</body></html>",
          { headers: { "content-type": "text/html" } },
        );
  try {
    await mount(
      React.createElement(
        MemoryRouter,
        null,
        React.createElement(Player, {
          game: {
            id: "player-fixture",
            name: "Test harness",
            engine: "unity-webgl",
            orientation: "landscape",
            gameUrl: "/games/player-fixture/index.html",
            displayAdapter: "unity-template-v1",
          },
        }),
      ),
    );
    await act(async () => {});
    const gameFrame = host.querySelector("iframe");
    assert.ok(gameFrame);
    await click(
      [...host.querySelectorAll("button")].find((b) =>
        b.textContent.includes("画面设置"),
      ),
    );
    await click(
      [...host.querySelectorAll("button")].find((b) =>
        b.textContent.includes("竖屏 1080"),
      ),
    );
    assert.equal(
      host.querySelector("iframe"),
      gameFrame,
      "调整比例必须保留同一 iframe，不能重启游戏",
    );
    assert.equal(
      JSON.parse(localStorage.getItem(displayStorageKey("player-fixture")))
        .height,
      1920,
    );
    await click(
      [...host.querySelectorAll("button")].find((b) =>
        b.textContent.includes("画面设置"),
      ),
    );
    assert.equal(
      host.querySelector("iframe"),
      gameFrame,
      "收起设置不能卸载游戏",
    );
    console.log(
      "播放器检查通过：调整比例、展开收起设置均保留同一 iframe，设置已保存。",
    );
    await act(() => root.unmount());
    root = null;
  } finally {
    globalThis.fetch = actualFetch;
  }

  const iframe = document.createElement("iframe");
  document.body.appendChild(iframe);
  iframe.contentDocument.body.innerHTML =
    '<div id="unity-container"><canvas id="unity-canvas"></canvas><div id="unity-footer"></div></div>';
  const dispose = attachUnityDisplayAdapter(iframe);
  assert.equal(typeof dispose, "function");
  assert.ok(iframe.contentDocument.querySelector("style[data-portal-display]"));
  dispose();
  assert.equal(
    iframe.contentDocument.querySelector("style[data-portal-display]"),
    null,
  );
  iframe.remove();
  console.log("Unity 同源显示适配契约注入与清理检查通过（未测试 GPU 渲染）。");
  assert.deepEqual(runtimeErrors, [], "组件交互期间不应出现运行错误");
} finally {
  if (root) await act(() => root.unmount());
  await server.close();
  dom.window.close();
}
