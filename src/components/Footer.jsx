import { Gamepad2, Heart } from "lucide-react";
import { Link } from "react-router-dom";
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <Link to="/" className="footer-brand">
            <Gamepad2 /> MyGamePortal
          </Link>
          <p>小小的游戏，大大的快乐。</p>
        </div>
        <div className="footer-links">
          <Link to="/games">探索游戏</Link>
          <Link to="/games?featured=true">精选推荐</Link>
          <span>适度游戏，享受生活</span>
        </div>
        <p className="copyright">
          © {new Date().getFullYear()} MyGamePortal{" "}
          <span>
            用 <Heart size={13} /> 打造的独立游戏小站
          </span>
        </p>
      </div>
    </footer>
  );
}
