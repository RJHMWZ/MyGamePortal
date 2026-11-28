import GameCard from "./GameCard";
import EmptyState from "./EmptyState";
import { useEffect, useRef } from "react";
export default function GameGrid({ games, compact = false }) {
  const grid = useRef(null);
  const ids = games.map((game) => game.id).join(",");
  useEffect(() => {
    const element = grid.current;
    if (!element || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.dataset.reveal = "visible";
          observer.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    element.dataset.reveal = "pending";
    observer.observe(element);
    return () => observer.disconnect();
  }, [ids]);
  return games.length ? (
    <div ref={grid} className={`game-grid ${compact ? "compact-grid" : ""}`}>
      {games.map((game) => (
        <GameCard key={game.id} game={game} compact={compact} />
      ))}
    </div>
  ) : (
    <EmptyState />
  );
}
