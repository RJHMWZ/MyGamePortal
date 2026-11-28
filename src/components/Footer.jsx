import { Link } from "react-router-dom";
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Link className="footer-brand" to="/">
          黑马游戏社<span>独立制作，认真玩。</span>
        </Link>
        <span>© {new Date().getFullYear()} 黑马游戏社</span>
        <Link to="/games">浏览游戏库</Link>
      </div>
    </footer>
  );
}
