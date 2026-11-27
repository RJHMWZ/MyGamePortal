import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";
import { selectGames } from "../data/catalog";
import CategoryMenu from "../components/CategoryMenu";
import GameGrid from "../components/GameGrid";
import EmptyState from "../components/EmptyState";
import SearchInput from "../components/SearchInput";
export default function Games() {
  const [params, setParams] = useSearchParams(),
    category = params.get("category") || "",
    query = params.get("q") || "",
    sort = params.get("sort") || "newest",
    featured = params.get("featured") === "true";
  function change(key, value) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  }
  const result = selectGames({ category, query, sort, featured });
  return (
    <div className="page library">
      <div className="page-intro">
        <span className="eyebrow">发现下一份快乐</span>
        <h1>
          游戏库<span className="orange-text">.</span>
        </h1>
        <p>随时来一局，总有一款适合现在的你。</p>
      </div>
      <div className="library-panel">
        <label className="library-search">
          <Search size={21} />
          <SearchInput
            value={query}
            onValueChange={(value) => change("q", value)}
            placeholder="搜索游戏名称…"
            aria-label="按游戏名称搜索"
          />
        </label>
        <CategoryMenu
          selected={category}
          onSelect={(value) => change("category", value)}
        />
        <div className="filter-bottom">
          <span>
            找到 <strong>{result.length}</strong> 款游戏
          </span>
          <div>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) =>
                  change("featured", e.target.checked ? "true" : "")
                }
              />
              只看推荐
            </label>
            <label className="sort">
              <SlidersHorizontal size={16} />
              <select
                aria-label="游戏排序"
                value={sort}
                onChange={(e) => change("sort", e.target.value)}
              >
                <option value="newest">最新加入</option>
                <option value="popular">热门优先</option>
              </select>
            </label>
          </div>
        </div>
      </div>
      {sort === "popular" && (
        <p className="subtle">
          暂无真实热度统计，当前优先展示编辑推荐；不展示虚构游玩人数。
        </p>
      )}
      {result.length ? (
        <GameGrid games={result} />
      ) : (
        <EmptyState
          title={query ? "没有找到匹配的游戏" : "这个分类正在准备中"}
          description="更多小游戏会陆续加入，也可以先看看其他分类。"
          reset={() => setParams({})}
        />
      )}
    </div>
  );
}
