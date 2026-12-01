import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Header from "./components/Header";
import Home from "./pages/Home";
import Games from "./pages/Games";
import GameDetail from "./pages/GameDetail";
import PlayGame from "./pages/PlayGame";
import EmptyState from "./components/EmptyState";
function ScrollReset() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
export default function App() {
  return (
    <BrowserRouter>
      <ScrollReset />
      <div className="dashboard-shell">
        <Header />
        <main id="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/games" element={<Games />} />
            <Route path="/games/:id" element={<GameDetail />} />
            <Route path="/play/:id" element={<PlayGame />} />
            <Route
              path="*"
              element={
                <EmptyState
                  title="这个页面走丢了"
                  description="去游戏库，发现下一份快乐。"
                />
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
