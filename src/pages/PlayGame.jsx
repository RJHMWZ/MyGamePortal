import { useParams } from "react-router-dom";
import { findGame } from "../data/catalog";
import GamePlayer from "../components/GamePlayer";
import EmptyState from "../components/EmptyState";
export default function PlayGame() {
  const game = findGame(useParams().id);
  return (
    <div className="page play-page">
      {game ? (
        <GamePlayer key={game.id} game={game} />
      ) : (
        <EmptyState title="游戏不存在" description="未找到已发布的游戏配置。" />
      )}
    </div>
  );
}
