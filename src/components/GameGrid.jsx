import GameCard from "./GameCard";
import EmptyState from "./EmptyState";
export default function GameGrid({ games, compact = false }) {
  return games.length ? (
    <div className={`game-grid ${compact ? "compact-grid" : ""}`}>
      {games.map((game) => (
        <GameCard key={game.id} game={game} compact={compact} />
      ))}
    </div>
  ) : (
    <EmptyState />
  );
}
