import { Link, useParams } from "react-router-dom";
import { Play, Monitor, Smartphone, MousePointer2 } from "lucide-react";
import { findGame, categoryName } from "../data/catalog";
import EmptyState from "../components/EmptyState";

export default function GameDetail() {
  const game = findGame(useParams().id);
  if (!game)
    return (
      <div className="page">
        <EmptyState
          title="游戏不存在"
          description="这款游戏未注册，或暂未发布。"
        />
      </div>
    );
  return (
    <div className="page detail">
      <div className="breadcrumbs">
        <Link to="/games">游戏库</Link>
        <span>/</span>
        <span>{game.displayName || game.name}</span>
      </div>
      <section className="detail-hero">
        <Link
          className={`detail-cover ${game.orientation}`}
          to={`/play/${game.id}`}
          aria-label={`开始游戏 ${game.displayName || game.name}`}
        >
          <img
            src={game.cover}
            alt={`${game.displayName || game.name} 实机画面`}
          />
          <span>实机画面</span>
          <span className="detail-cover-play">
            <Play size={26} fill="currentColor" />
          </span>
        </Link>
        <div className="detail-info">
          <span className="eyebrow">
            {categoryName(game.category)} ·{" "}
            {game.id === "slay-game" ? "春节卡牌" : "独立制作"}
          </span>
          <h1>{game.displayName || game.name}</h1>
          <p>{game.description}</p>
          <div className="game-facts">
            <span>
              {game.orientation === "portrait" ? (
                <Smartphone size={17} />
              ) : (
                <Monitor size={17} />
              )}
              {game.orientation === "portrait" ? "竖屏画面" : "横屏画面"}
            </span>
            <span>浏览器直接游玩</span>
          </div>
          <Link className="button primary play-now" to={`/play/${game.id}`}>
            <Play size={18} fill="currentColor" />
            开始游戏
          </Link>
        </div>
      </section>
      <div className="detail-sections">
        <section className="info-panel">
          <h2>
            <MousePointer2 size={19} /> 操作方式
          </h2>
          <p>{game.controls}</p>
        </section>
        <section className="info-panel">
          <h2>游玩提示</h2>
          <p>
            首次加载需要一点时间。建议使用电脑浏览器，进入后可开启全屏，或在画面设置中调整显示比例。
          </p>
        </section>
      </div>
      {game.screenshots.length > 1 && (
        <section className="section">
          <div className="section-heading">
            <h2>游戏画面</h2>
          </div>
          <div className="screenshots">
            {game.screenshots.map((src, i) => (
              <a key={src} href={src} target="_blank" rel="noreferrer">
                <img
                  src={src}
                  alt={`${game.displayName || game.name} 实机截图 ${i + 1}`}
                  loading="lazy"
                />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
