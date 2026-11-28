import { Link } from "react-router-dom";
import { Spade, Puzzle, Coffee, Layers, Flag, LayoutGrid } from "lucide-react";
import { categories } from "../data/games";
import { catalog } from "../data/catalog";
const icons = {
  cards: Spade,
  puzzle: Puzzle,
  coffee: Coffee,
  layers: Layers,
  flag: Flag,
};
export default function CategoryMenu({ selected, onSelect, tiles = false }) {
  const available = categories.filter((category) =>
    catalog.some((game) => game.category === category.id),
  );
  if (tiles)
    return (
      <div className="category-tiles">
        {available.map((category) => {
          const Icon = icons[category.icon];
          return (
            <Link
              className={`category-tile ${category.color}`}
              key={category.id}
              to={`/games?category=${category.id}`}
            >
              <span className="category-icon">
                <Icon size={27} />
              </span>
              <h3>{category.name}</h3>
              <p>{category.description}</p>
            </Link>
          );
        })}
      </div>
    );
  return (
    <div className="category-menu" aria-label="游戏分类">
      <button
        aria-pressed={!selected}
        className={!selected ? "selected" : ""}
        onClick={() => onSelect("")}
      >
        <LayoutGrid size={17} />
        全部游戏
      </button>
      {available.map((category) => {
        const Icon = icons[category.icon];
        return (
          <button
            aria-pressed={selected === category.id}
            key={category.id}
            className={selected === category.id ? "selected" : ""}
            onClick={() => onSelect(category.id)}
          >
            <Icon size={17} />
            {category.name}
          </button>
        );
      })}
    </div>
  );
}
