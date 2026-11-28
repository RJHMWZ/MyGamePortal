import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { selectGames } from "../data/catalog";
import CategoryMenu from "../components/CategoryMenu";
import GameGrid from "../components/GameGrid";
import EmptyState from "../components/EmptyState";
import SearchInput from "../components/SearchInput";

export default function Games() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "";
  const query = params.get("q") || "";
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
        <label className="library-search">
          <Search size={19} />
          <SearchInput
            value={query}
            onValueChange={(value) => change("q", value)}
            placeholder="搜索游戏名称…"
            aria-label="按游戏名称搜索"
          />
        </label>
      </div>
      <div className="collection-summary">
        <span>{query ? `“${query}”的搜索结果` : "全部已上线作品"}</span>
        <span>{result.length} 款游戏</span>
      </div>
      {result.length ? (
        <GameGrid games={result} />
      ) : (
        <EmptyState
          title={query ? "没有找到匹配的游戏" : "这个分类正在准备中"}
          description="试试其他名称，或浏览全部游戏。"
          reset={() => setParams({})}
        />
      )}
    </div>
  );
}
