import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Gamepad2, Search, Menu, X } from "lucide-react";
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
    { to: "/", label: "发现", active: pathname === "/" },
    {
      to: "/games",
      label: "全部游戏",
      active: pathname === "/games" && !category,
    },
    ...categories
      .filter((item) => catalog.some((game) => game.category === item.id))
      .map((item) => ({
        to: `/games?category=${item.id}`,
        label: item.name,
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
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand" aria-label="黑马游戏社 首页">
            <span className="brand-icon">
              <Gamepad2 size={23} />
            </span>
            <span>
              黑马<span className="brand-accent">游戏社</span>
              <small>软件黑马王子出品</small>
            </span>
          </Link>
          <nav
            id="main-navigation"
            className={open ? "navigation open" : "navigation"}
            aria-label="主导航"
          >
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={link.active ? "active" : undefined}
                aria-current={link.active ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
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
              placeholder="搜索游戏"
            />
            <button type="submit" aria-label="提交搜索">
              <Search size={18} />
            </button>
          </form>
          <button
            className="menu-button icon-button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "关闭菜单" : "打开菜单"}
            aria-expanded={open}
            aria-controls="main-navigation"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}
