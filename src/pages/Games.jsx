import { useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { categoryName, selectGames } from "../data/catalog";
import CategoryMenu from "../components/CategoryMenu";
import GameGrid from "../components/GameGrid";
import EmptyState from "../components/EmptyState";
import SearchInput from "../components/SearchInput";

export default function Games() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "";
  const query = params.get("q") || "";
  const searchInput = useRef(null);
  function change(key, value) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete("sort");
        next.delete("featured");
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  }
  const result = selectGames({ category, query });
  const searchTerm = query.trim();
  const summary =
    [category && categoryName(category), searchTerm && `“${searchTerm}”的搜索结果`]
      .filter(Boolean)
      .join(" · ") || "全部已上线作品";
  return (
    <div className="page library">
      <div className="page-intro">
        <span className="eyebrow">THE COLLECTION</span>
        <h1>
          游戏库<span>.</span>
        </h1>
        <p>每一款，都有自己的乐趣。</p>
      </div>
      <div className="library-panel">
        <CategoryMenu
          selected={category}
          onSelect={(value) => change("category", value)}
        />
        <div className="library-search">
          <label className="library-search-field">
            <Search size={19} aria-hidden="true" />
            <SearchInput
              ref={searchInput}
              value={query}
              onValueChange={(value) => change("q", value)}
              placeholder="搜索游戏名称…"
              aria-label="按游戏名称搜索"
            />
          </label>
          {query && (
            <button
              type="button"
              className="library-search-clear"
              aria-label="清除搜索"
              onClick={() => {
                searchInput.current?.focus();
                change("q", "");
              }}
            >
              <X size={17} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <div className="collection-summary" role="status">
        <span>{summary}</span>
        <span>{result.length} 款游戏</span>
      </div>
      {result.length ? (
        <GameGrid games={result} />
      ) : (
        <EmptyState
          title={searchTerm ? "没有找到匹配的游戏" : "这个分类正在准备中"}
          description="试试其他名称，或浏览全部游戏。"
          reset={() => setParams({})}
        />
      )}
    </div>
  );
}
