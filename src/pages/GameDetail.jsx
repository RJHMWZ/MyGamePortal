import { Link, useParams } from "react-router-dom";
import {
  Play,
  Monitor,
  Smartphone,
  Box,
  Image,
  MousePointer2,
} from "lucide-react";
import { findGame, catalog, categoryName } from "../data/catalog";
import GameGrid from "../components/GameGrid";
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
  const related = catalog
    .filter((g) => g.id !== game.id)
    .sort(
      (a, b) =>
        Number(b.category === game.category) -
        Number(a.category === game.category),
    )
    .slice(0, 3);
  return (
    <div className="page detail">
      <div className="breadcrumbs">
        <Link to="/games">游戏库</Link>
        <span>/</span>
        <span>{game.name}</span>
      </div>
      <section className="detail-hero">
        <div className="detail-cover">
          <img src={game.cover} alt={`${game.name} 主题插画封面`} />
          <span>主题插画 · 非游戏实机画面</span>
        </div>
        <div className="detail-info">
          <span className="eyebrow">
            {categoryName(game.category)} · 独立小游戏
          </span>
          <h1>{game.name}</h1>
          <p>{game.description}</p>
          <div className="game-facts">
            <span>
              <Box />
              {game.engine === "unity-webgl" ? "Unity WebGL" : "HTML5"}
            </span>
            <span>
              {game.orientation === "portrait" ? <Smartphone /> : <Monitor />}
              {
                { portrait: "竖屏", landscape: "横屏", auto: "自动适应" }[
                  game.orientation
                ]
              }
            </span>
          </div>
          <Link className="button primary play-now" to={`/play/${game.id}`}>
            <Play size={19} fill="currentColor" />
            开始游戏 <span>Play Now</span>
          </Link>
          <small>无需下载 · 无需登录 · 浏览器直接游玩</small>
        </div>
      </section>
      <div className="detail-sections">
        <section className="info-panel">
          <h2>关于这款游戏</h2>
          <p>{game.description}</p>
          <h3>
            <MousePointer2 size={18} />
            如何操作
          </h3>
          <p>{game.controls}</p>
        </section>
        <section className="info-panel">
          <h2>游玩提示</h2>
          <p>
            首次进入需要加载游戏资源，请保持页面打开。手机若出现内存不足或黑屏，可关闭其他标签页后重新加载。
          </p>
          <p>横屏游戏建议将手机横向放置；全屏支持情况取决于设备浏览器。</p>
        </section>
      </div>
      <section className="section">
        <div className="section-heading">
          <h2>
            <Image size={22} />
            游戏截图
          </h2>
        </div>
        {game.screenshots.length ? (
          <div className="screenshots">
            {game.screenshots.map((src, i) => (
              <a key={src} href={src} target="_blank" rel="noreferrer">
                <img src={src} alt={`${game.name} 实机截图 ${i + 1}`} />
              </a>
            ))}
          </div>
        ) : (
          <div className="screenshot-empty">
            <Image />
            <p>实机截图待补充</p>
            <span>我们只展示真实的游戏画面。</span>
          </div>
        )}
      </section>
      <section className="section">
        <div className="section-heading">
          <h2>你可能还会喜欢</h2>
          <Link className="text-link" to="/games">
            查看全部
          </Link>
        </div>
        <GameGrid games={related} />
      </section>
    </div>
  );
}
