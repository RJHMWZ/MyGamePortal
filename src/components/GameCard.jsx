import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import { categoryName } from "../data/catalog";

export default function GameCard({ game, compact = false }) {
  const title = game.displayName || game.name;
  function pressLink(event) {
    if (event.pointerType === "touch" && event.isPrimary)
      event.target.closest("a")?.setAttribute("data-touch-pressed", "");
  }
  function releaseLink(event) {
    if (event.pointerType === "touch" && event.isPrimary) {
      event.currentTarget
        .querySelector("[data-touch-pressed]")
        ?.removeAttribute("data-touch-pressed");
    }
  }
  return (
    <article
      className={`game-card ${compact ? "compact" : ""}`}
      onPointerDown={pressLink}
      onPointerUp={releaseLink}
      onPointerCancel={releaseLink}
      onLostPointerCapture={releaseLink}
    >
      <Link
        className={`card-cover ${game.orientation}`}
        to={`/play/${game.id}`}
        aria-label={`立即玩 ${title}`}
      >
        <img src={game.cover} alt={`${title} 实机画面`} loading="lazy" />
        <span className="card-play" aria-hidden="true">
          <Play fill="currentColor" size={19} />
        </span>
      </Link>
      <div className="card-body">
        <div className="card-meta">
          <span>{categoryName(game.category).replace("游戏", "")}</span>
          <span>{game.orientation === "portrait" ? "竖屏" : "横屏"}</span>
        </div>
        <h3>
          <Link to={`/games/${game.id}`}>{title}</Link>
        </h3>
        <p>{game.subtitle || game.description}</p>
        <div className="card-bottom">
          <Link className="card-start" to={`/play/${game.id}`}>
            <Play size={14} fill="currentColor" />
            立即玩
          </Link>
          <Link className="card-details" to={`/games/${game.id}`}>
            游戏详情
          </Link>
        </div>
      </div>
    </article>
  );
}
