import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Maximize,
  Minimize,
  RotateCcw,
  CircleAlert,
  LoaderCircle,
  ChevronLeft,
  Monitor,
  SlidersHorizontal,
} from "lucide-react";
import PlayerDisplaySettings from "./PlayerDisplaySettings";
import {
  defaultDisplay,
  loadDisplay,
  sanitizeDisplay,
  displayStorageKey,
  fitDisplay,
} from "../utils/playerDisplay";
import { attachUnityDisplayAdapter } from "../utils/unityDisplayAdapter";
const labels = {
  checking: "正在检查游戏资源",
  opening: "正在打开游戏入口",
  loaded: "入口已打开 · 游戏加载请看画面内提示",
  ready: "游戏已就绪",
  error: "加载失败",
};
export default function GamePlayer({ game }) {
  const [attempt, setAttempt] = useState(0),
    [status, setStatus] = useState("checking"),
    [error, setError] = useState(""),
    [fullscreen, setFullscreen] = useState(false),
    [theater, setTheater] = useState(false),
    [notice, setNotice] = useState(""),
    [settingsOpen, setSettingsOpen] = useState(false),
    [display, setDisplay] = useState(() => loadDisplay(game)),
    [area, setArea] = useState({ width: 0, height: 0 });
  const container = useRef(null),
    stage = useRef(null),
    frame = useRef(null),
    timer = useRef(null),
    disposeAdapter = useRef(null);
  const fixed = game.engine === "unity-webgl",
    viewport = game.viewport || { width: 960, height: 638 },
    adapted = fixed && game.displayAdapter === "unity-template-v1";
  const layout = fitDisplay(area, display, adapted ? 38 : 0);
  const scale = Math.min(
    layout.width / viewport.width,
    layout.height / viewport.height,
  );
  function changeDisplay(patch) {
    setDisplay((previous) =>
      sanitizeDisplay({ ...previous, ...patch }, defaultDisplay(game)),
    );
  }
  useEffect(() => {
    try {
      localStorage.setItem(displayStorageKey(game.id), JSON.stringify(display));
    } catch {
      setNotice("浏览器未允许保存设置；本次调整仍然生效。");
    }
  }, [display, game.id]);
  useEffect(
    () => () => {
      disposeAdapter.current?.();
      disposeAdapter.current = null;
    },
    [attempt],
  );
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    let active = true;
    async function check() {
      try {
        if (!["unity-webgl", "html5"].includes(game.engine))
          throw new Error("不支持的游戏引擎。");
        const url = new URL(game.gameUrl, window.location.origin);
        if (
          url.origin !== window.location.origin ||
          !url.pathname.startsWith("/games/")
        )
          throw new Error("仅支持本站 games 目录内的游戏。");
        const response = await fetch("/game-manifest.json", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok)
          throw new Error("无法读取资源清单，请重新构建或重启开发服务器。");
        const info = (await response.json())[game.id];
        if (!info?.available)
          throw new Error(
            `游戏尚未接入完整文件：${info?.missing?.join("、") || "未找到资源清单"}。请复制完整构建后重试。`,
          );
        const entry = await fetch(url, {
          signal: controller.signal,
          cache: "no-store",
        });
        const html = await entry.text();
        if (
          !entry.ok ||
          !/text\/html/i.test(entry.headers.get("content-type") || "") ||
          html.includes("/src/main.jsx") ||
          html.includes('<div id="root">')
        )
          throw new Error("游戏入口不存在，服务器返回了门户页面。");
        await Promise.all(
          info.resources.map(async (resource) => {
            const result = await fetch(resource, {
              method: "HEAD",
              signal: controller.signal,
              cache: "no-store",
            });
            if (
              !result.ok ||
              /text\/html/i.test(result.headers.get("content-type") || "")
            )
              throw new Error(`游戏资源缺失：${resource}`);
          }),
        );
        if (active) {
          setStatus("opening");
          timer.current = setTimeout(() => {
            setStatus("error");
            setError("游戏入口响应超时，请检查网络后重试。");
          }, 60000);
        }
      } catch (err) {
        if (active) {
          setStatus("error");
          setError(
            err.name === "AbortError"
              ? "资源检查超时，请检查连接并重试。"
              : err.message,
          );
        }
      } finally {
        clearTimeout(timeout);
      }
    }
    check();
    return () => {
      active = false;
      controller.abort();
      clearTimeout(timeout);
      clearTimeout(timer.current);
    };
  }, [game, attempt]);
  useEffect(() => {
    function changed() {
      setFullscreen(document.fullscreenElement === container.current);
    }
    function message(event) {
      if (
        event.origin !== window.location.origin ||
        event.source !== frame.current?.contentWindow ||
        event.data?.channel !== "my-game-portal" ||
        event.data?.gameId !== game.id
      )
        return;
      if (event.data.type === "ready") {
        clearTimeout(timer.current);
        setStatus("ready");
      }
      if (event.data.type === "error") {
        clearTimeout(timer.current);
        setStatus("error");
        setError(
          typeof event.data.message === "string"
            ? event.data.message.slice(0, 300)
            : "游戏报告了运行错误。",
        );
      }
    }
    function key(event) {
      if (event.key === "Escape") setTheater(false);
    }
    document.addEventListener("fullscreenchange", changed);
    window.addEventListener("message", message);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("fullscreenchange", changed);
      window.removeEventListener("message", message);
      window.removeEventListener("keydown", key);
    };
  }, [game.id]);
  useEffect(() => {
    const element = stage.current;
    const observer = new ResizeObserver(([entry]) =>
      setArea({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!theater) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [theater]);
  async function toggleFullscreen() {
    try {
      if (theater) {
        setTheater(false);
        return;
      }
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (container.current.requestFullscreen)
        await container.current.requestFullscreen();
      else {
        setTheater(true);
        setNotice("当前浏览器使用铺满窗口模式，可点击退出或按 Esc 返回。");
      }
    } catch {
      setTheater(true);
      setNotice("浏览器未允许系统全屏，已切换为铺满窗口模式。");
    }
  }
  function restart() {
    clearTimeout(timer.current);
    setStatus("checking");
    setError("");
    setNotice("");
    setAttempt((x) => x + 1);
  }
  function loaded() {
    clearTimeout(timer.current);
    if (adapted && frame.current) {
      disposeAdapter.current?.();
      disposeAdapter.current = attachUnityDisplayAdapter(frame.current);
      if (!disposeAdapter.current)
        setNotice("此游戏未使用约定的 Unity 模板，无法应用内部画面适配。");
    }
    setStatus((prev) =>
      prev === "ready" || prev === "error" ? prev : "loaded",
    );
  }
  return (
    <>
      <Link className="back-link" to={`/games/${game.id}`}>
        <ChevronLeft size={18} />
        返回游戏详情
      </Link>
      <div className="player-heading">
        <div>
          <span className="eyebrow">给自己一局游戏的时间</span>
          <h1>{game.name}</h1>
        </div>
        <span className="player-orientation">
          <Monitor size={17} />
          {display.height > display.width ? "竖屏显示" : "横屏显示"}
        </span>
      </div>
      <section
        ref={container}
        className={`player-shell ${theater ? "theater" : ""}`}
      >
        <div className="player-toolbar">
          <span className={`player-status ${status}`} role="status">
            {["checking", "opening"].includes(status) && (
              <LoaderCircle className="spin" size={16} />
            )}
            {labels[status]}
          </span>
          <div>
            <button
              className="player-control"
              onClick={() => setSettingsOpen((open) => !open)}
              aria-label="画面设置"
              aria-expanded={settingsOpen}
              aria-controls="display-settings"
            >
              <SlidersHorizontal size={18} />
              <span>画面设置</span>
            </button>
            <button
              onClick={restart}
              className="player-control"
              aria-label="重新开始"
            >
              <RotateCcw size={18} />
              <span>重新开始</span>
            </button>
            <button
              className="player-control"
              onClick={toggleFullscreen}
              aria-label={fullscreen || theater ? "退出全屏" : "全屏游戏"}
            >
              {fullscreen || theater ? (
                <Minimize size={18} />
              ) : (
                <Maximize size={18} />
              )}
              <span>{fullscreen || theater ? "退出全屏" : "全屏游戏"}</span>
            </button>
          </div>
        </div>
        {settingsOpen && (
          <PlayerDisplaySettings
            key={`${game.id}-${display.width}-${display.height}`}
            display={display}
            onChange={changeDisplay}
            onReset={() => {
              const defaults = defaultDisplay(game);
              setDisplay(defaults);
              return defaults;
            }}
          />
        )}
        <div
          className="player-stage adjustable-stage"
          ref={stage}
          style={{
            "--player-height": display.stageHeight
              ? `${display.stageHeight}px`
              : undefined,
          }}
        >
          {["opening", "loaded", "ready"].includes(status) && (
            <div className="viewport-surface">
              <div
                className="game-viewport"
                style={{ width: layout.width, height: layout.height }}
              >
                <iframe
                  key={attempt}
                  ref={frame}
                  title={`${game.name} 游戏`}
                  src={game.gameUrl}
                  allow="fullscreen; autoplay; gamepad"
                  allowFullScreen
                  onLoad={loaded}
                  onError={() => {
                    clearTimeout(timer.current);
                    setStatus("error");
                    setError("游戏页面加载失败，请重试。");
                  }}
                  style={
                    fixed && !adapted
                      ? {
                          width: viewport.width,
                          height: viewport.height,
                          transform: `translate(-50%, -50%) scale(${scale})`,
                        }
                      : undefined
                  }
                  className={fixed && !adapted ? "fixed-frame" : "fluid-frame"}
                />
              </div>
            </div>
          )}
          {status === "checking" && (
            <div className="player-overlay">
              <LoaderCircle size={34} className="spin" />
              <h2>准备好，快乐马上开始</h2>
              <p>正在核对入口与游戏资源…</p>
            </div>
          )}
          {status === "error" && (
            <div className="player-overlay error-overlay" role="alert">
              <CircleAlert size={38} />
              <h2>暂时无法打开这款游戏</h2>
              <p>{error}</p>
              <button className="button primary" onClick={restart}>
                <RotateCcw size={17} />
                重新检查
              </button>
              <Link to={`/games/${game.id}`}>返回游戏详情</Link>
            </div>
          )}
        </div>
        {notice && (
          <div className="player-notice" role="status">
            {notice}
          </div>
        )}
      </section>
      <div className="player-help">
        <div>
          <h2>游玩小提示</h2>
          <p>{game.controls || "请参考游戏内操作说明。"}</p>
          <p>
            首次加载需要一点时间。若长时间黑屏或出现内存提示，请关闭其他标签页后重新开始。
          </p>
          <p>
            画面过小或比例不对时，打开“画面设置”选择横屏 /
            竖屏，或调整缩放与播放器高度。100%
            表示完整适应窗口，放大后可滚动查看。
          </p>
        </div>
        <p>
          {game.engine === "unity-webgl"
            ? "Unity 原生加载页面保留；入口打开不代表引擎已完成初始化。"
            : "游戏在独立页面中运行，加载进度以游戏内提示为准。"}
        </p>
      </div>
    </>
  );
}
