import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Gamepad2, Search, Menu, X, LayoutGrid, Library, Layers, Puzzle } from "lucide-react";
import { catalog } from "../data/catalog";
import { categories } from "../data/games";
import SearchInput from "./SearchInput";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInput = useRef(null);
  useEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const category = new URLSearchParams(search).get("category") || "";
  const links = [
    { to: "/", label: "发现", icon: LayoutGrid, active: pathname === "/" },
    {
      to: "/games",
      label: "全部游戏",
      icon: Library,
      active: pathname === "/games" && !category,
    },
    ...categories
      .filter((item) => catalog.some((game) => game.category === item.id))
      .map((item) => ({
        to: `/games?category=${item.id}`,
        label: item.name,
        icon: item.id === "Puzzle" ? Puzzle : Layers,
        active: pathname === "/games" && category === item.id,
      })),
  ];
  function submit(event) {
    event.preventDefault();
    if (window.innerWidth <= 650 && !searchOpen) {
      setSearchOpen(true);
      return;
    }
    navigate(
      `/games${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`,
    );
    setOpen(false);
  }
  return (
    <>
      <a className="skip-link" href="#main">
        跳转到内容
      </a>
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
          <Link to="/" className="brand" aria-label="黑马游戏社 首页">
            <span className="brand-icon">
              <Gamepad2 size={23} />
            </span>
            <span>
              黑马<span className="brand-accent">游戏社</span>
              <small>软件黑马王子出品</small>
            </span>
          </Link>
          <span className="sidebar-caption">探索游戏</span>
          <nav
            id="main-navigation"
            className={open ? "navigation open" : "navigation"}
            aria-label="主导航"
          >
            {links.map(({ icon: Icon, ...link }) => (
              <Link
                key={link.to}
                to={link.to}
                title={link.label}
                className={link.active ? "active" : undefined}
                aria-current={link.active ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <Icon size={20} aria-hidden="true" />
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="sidebar-foot">
            <Gamepad2 size={24} aria-hidden="true" />
            <p>独立制作，即点即玩。</p>
            <small>黑马游戏社 · 游戏作品集</small>
          </div>
      </aside>
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="mobile-brand" aria-label="黑马游戏社 首页">
            <Gamepad2 size={22} />
            <span>黑马游戏社</span>
          </Link>
          <form
            className={`header-search ${searchOpen ? "search-open" : ""}`}
            onSubmit={submit}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setSearchOpen(false);
                searchInput.current?.blur();
              }
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                setSearchOpen(false);
            }}
            role="search"
          >
            <SearchInput
              ref={searchInput}
              aria-label="搜索游戏"
              value={query}
              onValueChange={setQuery}
              placeholder="搜索游戏，发现下一场冒险…"
            />
            <button type="submit" aria-label="提交搜索">
              <Search size={18} />
            </button>
          </form>
          <div className="workspace-label">
            <Gamepad2 size={20} aria-hidden="true" />
            <span>独立游戏作品集<small>{catalog.length} 款游戏 · 随时开玩</small></span>
          </div>
          <button
            className="menu-button icon-button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "关闭菜单" : "打开菜单"}
            aria-expanded={open}
            aria-controls="main-navigation"
            onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}
