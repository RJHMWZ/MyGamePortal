import { Link } from "react-router-dom";
import {
  Sparkles,
  Flame,
  Clock3,
  Grid2X2,
  Play,
  MousePointer2,
  ShieldCheck,
  Coffee,
} from "lucide-react";
import { catalog } from "../data/catalog";
import GameGrid from "../components/GameGrid";
import CategoryMenu from "../components/CategoryMenu";
function SectionTitle({ icon: Icon, title, text, to }) {
  return (
    <div className="section-heading">
      <div>
        <h2>
          <Icon size={23} />
          {title}
        </h2>
        {text && <p>{text}</p>}
      </div>
      {to && (
        <Link className="text-link" to={to}>
          查看全部
        </Link>
      )}
    </div>
  );
}
export default function Home() {
  const featured = catalog.filter((g) => g.featured);
  return (
    <div className="page home">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <span /> 你的日常快乐补给站
          </span>
          <h1>
            生活暂停一下，
            <br />
            快乐<span className="orange-text">开始游戏。</span>
          </h1>
          <p>
            不必下载，即点即玩。
            <br />
            在小小的游戏世界，发现简单的快乐。
          </p>
          <Link className="button primary" to="/games">
            <Play size={18} fill="currentColor" />
            探索全部游戏
          </Link>
          <div className="hero-notes">
            <span>
              <MousePointer2 size={16} />
              即点即玩
            </span>
            <span>
              <ShieldCheck size={16} />
              无需登录
            </span>
            <span>
              <Coffee size={16} />
              轻松一刻
            </span>
          </div>
        </div>
        <div className="hero-art" aria-label="卡牌与益智游戏主题插画">
          <span className="art-spark spark-one">✦</span>
          <span className="art-spark spark-two">✦</span>
          <div className="floating-pill">
            <Sparkles size={17} /> 小游戏，大快乐
          </div>
          <div className="hero-art-card">
            <img src="/images/card-cover.svg" alt="卡牌主题插画" />
            <div>
              <span>今日推荐</span>
              <strong>Card Game</strong>
              <Link to="/games/card-game" aria-label="查看 Card Game">
                <Play size={22} fill="currentColor" />
              </Link>
            </div>
          </div>
          <div className="mini-art-card">
            <img src="/images/arrow-cover.svg" alt="方向益智主题插画" />
            <span>动动脑，更有趣！</span>
          </div>
          <span className="art-caption">JUST ONE MORE GAME.</span>
        </div>
      </section>
      <div className="welcome-strip">
        <span>
          <Sparkles size={19} />
          <strong>欢迎来到你的游戏角落</strong>
        </span>
        <p>独立小游戏，认真收集每一份快乐。</p>
        <span className="strip-count">{catalog.length} 款已注册游戏</span>
      </div>
      <section className="section">
        <SectionTitle
          icon={Sparkles}
          title="精选推荐"
          text="从这里开始，总有一款合你心意"
          to="/games?featured=true"
        />
        <GameGrid games={featured} />
      </section>
      <section className="section">
        <SectionTitle
          icon={Grid2X2}
          title="今天，想玩点什么？"
          text="跟着心情，选一个分类"
        />
        <CategoryMenu tiles />
      </section>
      <div className="discovery-columns">
        <section className="section">
          <SectionTitle
            icon={Flame}
            title="热门游戏"
            text="暂以编辑精选展示，尚无热度数据"
            to="/games?sort=popular"
          />
          <GameGrid games={featured} compact />
        </section>
        <section className="section">
          <SectionTitle
            icon={Clock3}
            title="最新加入"
            text="新鲜的快乐，陆续抵达"
            to="/games?sort=newest"
          />
          <GameGrid
            games={[...catalog]
              .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
              .slice(0, 2)}
            compact
          />
        </section>
      </div>
      <section className="section">
        <SectionTitle
          icon={Grid2X2}
          title="所有游戏"
          text="慢慢挑，快乐不着急"
          to="/games"
        />
        <GameGrid games={catalog} />
      </section>
      <div className="closing-note">
        <span className="closing-icon">
          <Coffee size={34} />
        </span>
        <div>
          <h2>让快乐，简单一点。</h2>
          <p>打开浏览器，给自己一局游戏的时间。</p>
        </div>
        <Link className="button secondary" to="/games">
          去游戏库逛逛
        </Link>
      </div>
    </div>
  );
}
