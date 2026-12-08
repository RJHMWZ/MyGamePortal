import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Play,
  Pause,
  Monitor,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { catalog, categoryName } from "../data/catalog";
import GameGrid from "../components/GameGrid";
import useReducedMotion from "../hooks/useReducedMotion";

const moods = {
  "slay-game": {
    english: "SLAY THE NIAN",
    genre: "像素风 · 春节卡牌",
    accent: "#ffad78",
    preview: "/images/gameplay/slay-game-adventure.png",
  },
  "card-game": {
    english: "SORT CARD",
    genre: "观察力 · 翻牌整理",
    accent: "#a5a9ff",
  },
  "arrow-game": {
    english: "ARROW RESCUE",
    genre: "方向感 · 益智挑战",
    accent: "#f4cd7b",
  },
  "puzzle-game": {
    english: "BLUZZLE",
    genre: "花卉主题 · 益智挑战",
    accent: "#bdd8aa",
    preview: "/images/gameplay/puzzle-game-flower.png",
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
      <div className="home-feature-layout" style={{ "--game-accent": mood.accent }}>
        <section
          ref={section}
          className="spotlight"
          data-orientation={spotlight.orientation}
          aria-label="本期主推游戏"
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setHovered(true);
          }}
          onPointerLeave={() => setHovered(false)}
        >
          <div className="spotlight-copy">
            <div className="spotlight-story">
              <span className="spotlight-kicker">
                <Sparkles size={16} /> 发现你的下一局
              </span>
              <div>
                <p className="spotlight-genre">{mood.genre}</p>
                <h1 className="spotlight-title">{shortName(spotlight)}</h1>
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
            className="spotlight-visual"
            to={`/play/${spotlight.id}`}
            aria-label={`立即玩 ${spotlight.displayName || spotlight.name}`}
          >
            <span className="visual-caption">
              GAME PREVIEW <span>实机画面</span>
            </span>
            {catalog.map((game) => {
              const active = game.id === spotlight.id;
              return (
                <div
                  key={game.id}
                  className={`spotlight-screen ${game.orientation}`}
                  data-active={active}
                  aria-hidden={!active}
                >
                  <img
                    src={moods[game.id]?.preview || game.cover}
                    alt={`${game.displayName || game.name} 实机画面`}
                    fetchPriority={active ? "high" : undefined}
                  />
                </div>
              );
            })}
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
        <aside className="game-library" aria-labelledby="game-library-title">
          <div className="game-library-heading">
            <span className="eyebrow">MY GAME LIBRARY</span>
            <h2 id="game-library-title">游戏库 <span>{catalog.length}</span></h2>
          </div>
          <div className="game-library-list">
            {catalog.map((game) => (
              <div
                className={`library-item ${game.id === spotlight.id ? "is-selected" : ""}`}
                key={game.id}
              >
                <button
                  className="library-select"
                  type="button"
                  aria-label={`推荐 ${shortName(game)}`}
                  aria-pressed={game.id === spotlight.id}
                  onClick={() => {
                    setActiveId(game.id);
                    setAutoplay(false);
                  }}
                >
                  <img src={game.cover} alt="" />
                  <span>
                    <strong>{shortName(game)}</strong>
                    <small>{categoryName(game.category)}</small>
                  </span>
                </button>
                <Link
                  className="library-play"
                  to={`/play/${game.id}`}
                  aria-label={`立即玩 ${shortName(game)}`}
                >
                  <Play size={17} />
                </Link>
              </div>
            ))}
          </div>
          <Link className="library-browse" to="/games">浏览全部游戏</Link>
        </aside>
      </div>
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
            <span className="eyebrow">YOU MIGHT ALSO LIKE</span>
            <h2 id="more-games-title">为你推荐</h2>
          </div>
          <Link className="text-link" to="/games">
            全部游戏 <span>{catalog.length}</span>
          </Link>
        </div>
        <GameGrid games={catalog} />
      </section>
    </div>
  );
}
