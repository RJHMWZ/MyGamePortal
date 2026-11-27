import { SearchX } from "lucide-react";
import { Link } from "react-router-dom";
export default function EmptyState({
  title = "暂时没有找到游戏",
  description = "试试其他分类或搜索词吧。",
  reset,
}) {
  return (
    <div className="empty-state">
      <SearchX size={36} />
      <h2>{title}</h2>
      <p>{description}</p>
      {reset ? (
        <button className="button secondary" onClick={reset}>
          重置筛选
        </button>
      ) : (
        <Link className="button secondary" to="/games">
          浏览游戏库
        </Link>
      )}
    </div>
  );
}
