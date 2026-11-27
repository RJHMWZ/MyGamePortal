import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Gamepad2, Search, Menu, X } from "lucide-react";
import SearchInput from "./SearchInput";
export default function Header() {
  const [open, setOpen] = useState(false),
    [query, setQuery] = useState(""),
    navigate = useNavigate();
  const { pathname, search: locationSearch } = useLocation();
  const category = new URLSearchParams(locationSearch).get("category") || "";
  function navProps(active) {
    return {
      className: active ? "active" : undefined,
      "aria-current": active ? "page" : undefined,
    };
  }
  function search(event) {
    event.preventDefault();
    navigate(`/games?q=${encodeURIComponent(query.trim())}`);
    setOpen(false);
  }
  return (
    <>
      <a className="skip-link" href="#main">
        跳转到内容
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand" aria-label="MyGamePortal 首页">
            <span className="brand-icon">
              <Gamepad2 size={27} />
            </span>
            <span>
              MyGame<span className="brand-accent">Portal</span>
              <small>快乐，即刻开玩</small>
            </span>
          </Link>
          <nav
            className={open ? "navigation open" : "navigation"}
            aria-label="主导航"
          >
            <Link
              onClick={() => setOpen(false)}
              to="/"
              {...navProps(pathname === "/")}
            >
              首页
            </Link>
            <Link
              onClick={() => setOpen(false)}
              to="/games"
              {...navProps(pathname === "/games" && !category)}
            >
              全部游戏
            </Link>
            {[
              ["Card", "卡牌游戏"],
              ["Puzzle", "益智游戏"],
              ["Casual", "休闲游戏"],
            ].map(([id, name]) => (
              <Link
                onClick={() => setOpen(false)}
                key={id}
                to={`/games?category=${id}`}
                {...navProps(pathname === "/games" && category === id)}
              >
                {name}
              </Link>
            ))}
          </nav>
          <form className="header-search" onSubmit={search} role="search">
            <Search size={18} />
            <SearchInput
              aria-label="搜索游戏"
              value={query}
              onValueChange={setQuery}
              placeholder="发现你的下一款游戏"
            />
            <button type="submit" aria-label="提交搜索">
              <Search size={17} />
            </button>
          </form>
          <button
            className="menu-button icon-button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "关闭菜单" : "打开菜单"}
            aria-expanded={open}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}
