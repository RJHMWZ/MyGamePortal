import { Link } from "react-router-dom";
import { Play, Box, Clock3 } from "lucide-react";
import { categoryName } from "../data/catalog";
export default function GameCard({ game, compact = false }) {
  return (
    <Link
      to={`/games/${game.id}`}
      className={`game-card ${compact ? "compact" : ""}`}
    >
      <div className="card-cover">
        <img
          src={game.cover}
          alt={`${game.name} 主题插画封面`}
          loading="lazy"
        />
        <span className="cover-label">
          {game.integrationStatus === "pending" ? (
            <>
              <Clock3 size={13} /> 待接入
            </>
          ) : (
            <>
              <Box size={13} />{" "}
              {game.engine === "html5" ? "HTML5" : "Unity WebGL"}
            </>
          )}
        </span>
        <span className="card-play">
          <Play fill="currentColor" size={21} />
        </span>
      </div>
      <div className="card-body">
        <div className="card-title">
          <h3>{game.name}</h3>
          <span className={`category-tag ${game.category.toLowerCase()}`}>
            {categoryName(game.category).replace("游戏", "")}
          </span>
        </div>
        <p>{game.subtitle || game.description}</p>
        <div className="card-bottom">
          <span>{game.tags?.join(" · ")}</span>
          <span>查看游戏</span>
        </div>
      </div>
    </Link>
  );
}
