import { games, categories } from "./games.js";
export const catalog = games.filter((game) => game.published);
export const categoryName = (id) =>
  categories.find((category) => category.id === id)?.name || id;
export const findGame = (id) => catalog.find((game) => game.id === id);
export function selectGames({
  category = "",
  query = "",
  sort = "newest",
  featured = false,
} = {}) {
  return catalog
    .filter(
      (g) =>
        (!category || g.category === category) &&
        `${g.name} ${g.displayName || ""}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()) &&
        (!featured || g.featured),
    )
    .sort((a, b) =>
      sort === "popular"
        ? b.popularity - a.popularity || Number(b.featured) - Number(a.featured)
        : b.publishedAt.localeCompare(a.publishedAt),
    );
}
