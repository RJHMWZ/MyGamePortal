import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Play,
  Pause,
  Monitor,
  Smartphone,
  Sparkles,
  Gamepad2,
} from "lucide-react";
import { catalog } from "../data/catalog";
import GameGrid from "../components/GameGrid";
import useReducedMotion from "../hooks/useReducedMotion";
import usePointerSurface from "../hooks/usePointerSurface";

const moods = {
  "slay-game": {
    english: "SLAY THE NIAN",
    genre: "像素风 · 春节卡牌",
    accent: "#ff8b5c",
  },
  "card-game": {
    english: "SORT CARD",
    genre: "观察力 · 翻牌整理",
    accent: "#b4a3ff",
  },
  "arrow-game": {
    english: "ARROW RESCUE",
    genre: "方向感 · 益智挑战",
    accent: "#79dece",
  },
};
const shortName = (game) => (game.displayName || game.name).split(" · ")[0];

export default function Home() {
  const [activeId, setActiveId] = useState(
    () => (catalog.find((game) => game.id === "slay-game") || catalog[0])?.id,
  );
  const [autoplay, setAutoplay] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [inView, setInView] = useState(false);
  const section = useRef(null);
  const reduced = useReducedMotion();
  const surface = usePointerSurface(4);
  const spotlight = catalog.find((game) => game.id === activeId) || catalog[0];
  const running =
    catalog.length > 1 &&
    autoplay &&
    !reduced &&
    !hovered &&
    !focused &&
    visible &&
    inView;

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    const element = section.current;
    const observer =
      window.IntersectionObserver && element
        ? new IntersectionObserver(
            ([entry]) =>
              setInView(entry.isIntersecting && entry.intersectionRatio >= 0.2),
            { threshold: 0.2 },
          )
        : null;
    if (observer) observer.observe(element);
    else setInView(true);
    return () => {
      document.removeEventListener("visibilitychange", update);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      setActiveId(
        (id) =>
          catalog[
            (catalog.findIndex((game) => game.id === id) + 1) % catalog.length
          ].id,
      );
    }, 9000);
    return () => window.clearTimeout(timer);
  }, [activeId, running]);

  if (!spotlight)
    return (
      <div className="page">
        <GameGrid games={[]} />
      </div>
    );
  const mood = moods[spotlight.id] || {
    english: "PLAY SOMETHING GOOD",
    genre: "独立游戏",
    accent: "#ff8b5c",
  };
  const Orientation =
    spotlight.orientation === "portrait" ? Smartphone : Monitor;

  return (
    <div
      className="page home"
      data-motion-active={inView && visible && !reduced}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <div className="ambient-field" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="home-intro">
        <div>
          <span className="eyebrow">
            <Gamepad2 size={16} /> THE PLAY ROOM
          </span>
          <h1>
            好游戏，<span className="kinetic-title">打开就玩</span>
            <span>.</span>
          </h1>
        </div>
        <p>
          {catalog.length} 款独立小游戏
          <br />
          下一局，由你选择。
        </p>
      </div>
      <section
        ref={section}
        className="spotlight"
        aria-label="本期主推游戏"
        style={{ "--game-accent": mood.accent }}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
      >
        <div className="spotlight-copy">
          <div className="spotlight-story" key={spotlight.id}>
            <span className="spotlight-kicker">
              <Sparkles size={16} /> 发现你的下一局
            </span>
            <div>
              <p className="spotlight-genre">{mood.genre}</p>
              <h2>{shortName(spotlight)}</h2>
              <p className="spotlight-english">{mood.english}</p>
            </div>
            <p className="spotlight-description">{spotlight.description}</p>
            <div className="spotlight-actions">
              <Link className="button primary" to={`/play/${spotlight.id}`}>
                <Play size={17} fill="currentColor" />
                立即玩
              </Link>
              <Link className="spotlight-details" to={`/games/${spotlight.id}`}>
                了解游戏
              </Link>
            </div>
            <span className="spotlight-meta">
              <Orientation size={15} />
              {spotlight.orientation === "portrait" ? "竖屏体验" : "横屏体验"}
              <span>无需下载</span>
            </span>
          </div>
        </div>
        <Link
          {...surface}
          className="spotlight-visual"
          to={`/play/${spotlight.id}`}
          aria-label={`立即玩 ${spotlight.displayName || spotlight.name}`}
        >
          <span className="viewport-grid" aria-hidden="true" />
          <span className="visual-caption">
            GAME PREVIEW <span>实机画面</span>
          </span>
          <div
            key={spotlight.id}
            className={`spotlight-screen ${spotlight.orientation}`}
          >
            <img
              src={spotlight.cover}
              alt={`${spotlight.displayName || spotlight.name} 实机画面`}
              fetchPriority="high"
            />
          </div>
          <span className="visual-hint">点击画面，即刻开玩</span>
          <span className="visual-play">
            <Play size={22} fill="currentColor" />
          </span>
        </Link>
        {catalog.length > 1 && (
          <div
            className="spotlight-switcher"
            role="group"
            aria-label="切换主推游戏"
          >
            {catalog.map((game) => (
              <button
                key={game.id}
                type="button"
                className="spotlight-tab"
                aria-label={`主推：${shortName(game)}`}
                aria-pressed={game.id === spotlight.id}
                onClick={() => {
                  setActiveId(game.id);
                  setAutoplay(false);
                }}
              >
                <img src={game.cover} alt="" />
                <span>
                  {shortName(game)}
                  <small>{game.subtitle}</small>
                </span>
                {game.id === spotlight.id && (
                  <span
                    key={`${activeId}-${running}`}
                    className="spotlight-progress"
                    data-running={running}
                    aria-hidden="true"
                  >
                    <i />
                  </span>
                )}
              </button>
            ))}
            {!reduced && (
              <button
                type="button"
                className="spotlight-autoplay"
                aria-label={autoplay ? "暂停自动切换" : "开启自动切换"}
                aria-pressed={autoplay}
                onClick={() => setAutoplay((value) => !value)}
              >
                {autoplay ? <Pause size={17} /> : <Play size={17} />}
              </button>
            )}
          </div>
        )}
      </section>
      <section
        className="section home-library"
        aria-labelledby="more-games-title"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">KEEP EXPLORING</span>
            <h2 id="more-games-title">还有这些，也值得一玩</h2>
          </div>
          <Link className="text-link" to="/games">
            全部游戏 <span>{catalog.length}</span>
          </Link>
        </div>
        <GameGrid games={catalog.filter((game) => game.id !== spotlight.id)} />
      </section>
    </div>
  );
}
