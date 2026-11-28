# MyGamePortal

个人小游戏门户。本阶段仅 Windows 本地运行，沿用原有 React + Vite 项目，增加 React Router 和 Lucide React，无登录、数据库、广告或外部游戏链接。

## 本地运行

当前电脑的项目目录为 `D:\UnityProject\MyGamePortal`。其他电脑请使用实际克隆目录。

运行环境使用 Node.js 24.x LTS，建议 24.15.0 或更新的 24.x 版本，以满足测试依赖要求。从 https://nodejs.org/en/download 下载 Windows x64 的 `.msi` 安装包，保留 npm 和添加 PATH 的默认选项，安装后重新打开 PowerShell。运行 `node --version` 和 `npm.cmd --version` 确认安装成功。网站运行不需要另外安装 Unity 编辑器、数据库、Python 或 Docker。

首次安装与启动（已有锁文件，使用 `npm ci` 安装对应版本）：

```powershell
cd D:\UnityProject\MyGamePortal
npm.cmd ci
npm.cmd run dev
```

浏览器访问终端显示的地址，当前为 http://localhost:5173/ 。Windows PowerShell 限制执行 npm.ps1 时，使用 npm.cmd，无需更改系统执行策略。现有开发服务器可以继续使用；配置或依赖变化后若未自动刷新，可重新启动。

也可双击项目根目录的 `start-local.cmd`。脚本会在首次缺少依赖时安装，然后在 http://localhost:5173/ 启动本机开发服务器。保持窗口打开，按 Ctrl+C 停止；重启电脑后需再次启动。此方式用于本机运行，不会发布到公网，也没有配置开机自启。

构建与本地检查生产产物：

```powershell
npm.cmd run build
npm.cmd run preview
```

生产文件位于 `dist/`，完整游戏构建也会复制进去。

## 页面与文件

- `/`：推荐、热门、最新、分类、全部游戏。
- `/games`：名称搜索、五类分类、最新/热门排序和推荐过滤；筛选条件保留在 URL，支持分享与浏览器返回。
- `/games/:id`：游戏资料、封面、截图、方向、操作说明与相关推荐。
- `/play/:id`：独立 iframe 播放、入口/资源检查、错误提示、重启与全屏。
- 未知游戏与未知页面显示明确空状态。

```text
src/
  components/
    Header.jsx Footer.jsx GameCard.jsx GameGrid.jsx
    GamePlayer.jsx CategoryMenu.jsx EmptyState.jsx
  pages/
    Home.jsx Games.jsx GameDetail.jsx PlayGame.jsx
  data/
    games.js       # 唯一游戏注册表与分类
    catalog.js     # 已发布数据选择与过滤
  styles/global.css
  App.jsx main.jsx
scripts/
  game-manifest.js # 开发时动态检查；构建时输出 game-manifest.json
  verify.test.js   # 配置、搜索、过滤与缺失资源检查
  verify-http.js   # HTTP 路由与 Unity 资源检查
  verify-render.js # React 组件服务端渲染冒烟检查
  verify-client.js # 开发服务器前端模块链检查，检测依赖 504
public/images/     # 三款已注册游戏的本地 SVG 主题插画，不是实机截图
public/favicon.svg # 本地 Logo 图标
```

原来的 `src/App.css`、`src/index.css` 和示例 assets 已保留，但不再由入口引用。现有 package.json 未删除。

## 当前游戏资源

| 注册 ID | 实际入口 | 资源检查 |
| --- | --- | --- |
| card-game | /games/card-game/index.html | 完整构建存在，Unity 标题 SortCard |
| arrow-game | /games/Arrow-game/index.html | 完整构建存在，Unity 标题 ArrowRescue3D |
| slay-game | /games/Slay-game/index.html | 春节主题卡牌，完整构建存在，Unity 标题 SlayTheNian |

当前注册 Card、Arrow 和春节卡牌三款真实游戏，不展示占位游戏。资源目录区分大小写，未来 Linux 部署也必须保留 `Arrow-game` 和 `Slay-game` 大写首字母。Puzzle 是 Arrow 所属的益智分类。春节卡牌属于 Card，加入推荐区域和最新游戏，支持用“春节”搜索。

三套现有 Unity 文件均未修改。Card、Arrow 的原始 SHA-256 记录在 `docs/unity-original-hashes.json`，春节卡牌记录在 `docs/slay-original-hashes.json`。

当前所有游戏热度为 0。热门区域使用编辑精选并明确说明，没有伪造玩家数。日期为本次接入日期。封面明确标注为主题插画；真实截图未提供，截图区域显示待补充。

## 新增 Unity WebGL 游戏

1. 将**完整**导出目录复制到 `public/games/新游戏目录/`，包括 index.html、Build、TemplateData，以及导出时存在的 StreamingAssets 等其他文件。不要只复制 index.html。
2. 在 `src/data/games.js` 的 games 数组新增对象。必需字段：id、name、description、cover、category、engine、orientation、gameUrl、screenshots、featured、published。
3. engine 设为 `unity-webgl`，gameUrl 例如 `/games/my-game/index.html`。category 为 Card / Puzzle / Casual / Sorting / Strategy；orientation 为 landscape / portrait / auto。
4. 将自有封面与真实截图放入 public/images，配置以 `/images/` 开头的路径。没有截图可以保留空数组。
5. 可选字段：subtitle、tags、controls、publishedAt（YYYY-MM-DD）、popularity（真实统计值；没有统计请填 0）、displaySize（默认设计画面宽高，例如 `{ width: 1080, height: 1920 }`）。viewport 仅用于没有适配器的旧模板回退。
6. 当前三款游戏启用 `displayAdapter: 'unity-template-v1'`，与门户约定使用同源 Unity 默认模板的 `#unity-container`、`#unity-canvas` 和 `#unity-footer`。门户仅在 iframe 入口加载后附加运行时显示样式，使 canvas 跟随选定比例，并为原始底栏预留 38px；保留原生加载与错误界面。原始 HTML、CSS、构建文件和资源路径均不修改，不访问 Unity 实例或跨域 DOM。新游戏只有采用相同模板时才应启用这个适配器，自定义模板需要另行定义适配契约。
7. 刷新本地页面。开发资源清单会重新检查磁盘；更新注册表后建议重启 Vite，生产环境必须重新构建，以更新 `game-manifest.json`。

资源验证器支持当前 Unity 常见 `buildUrl + '/构建文件'` 模板，并检查 loader/data/framework/wasm 引用和模板资源。若将来使用自定义 Unity 模板、变量生成文件名或外部 CDN，应扩展验证器，不能将未验证的资源标成可用。

## 新增 HTML5 游戏

完整游戏放入 `public/games/目录/`，保留 HTML、JavaScript、CSS、图片、音频的相对路径。在相同注册表中设置 `engine: 'html5'`、本地 gameUrl 和合适的 orientation，其他字段同上。HTML5 iframe 会随容器铺开，游戏本身也应实现响应式布局。

本项目没有提供真实 HTML5 游戏，所以未添加虚构 HTML5 游戏。该加载分支与资源校验已实现，资源校验使用临时测试夹具验证；真实 HTML5 交互仍需接入后验收。

可选的同源通信约定：游戏只在自己的初始化真正完成后执行：

```js
window.parent.postMessage({
  channel: 'my-game-portal', gameId: '你注册的id', type: 'ready'
}, window.location.origin)
```

运行出错可发送相同 channel、gameId，type 设为 error，并附带字符串 message。门户同时核对 origin、source、channel 和 gameId；不访问跨域 iframe，不接受其他窗口的消息。未集成协议的游戏显示“入口已打开”，不冒充“引擎就绪”。现有 Unity 未接入该协议，保留原始进度、警告与错误弹窗。

## 播放器行为

- 点击播放器右上角“画面设置”，可以选择横屏 1920×1080、竖屏 1080×1920、交换宽高，或输入 240–3840 的自定义画面宽高并应用。
- 尺寸决定画面比例；iframe 和 canvas 依实际可用空间缩放，不强制手机创建全分辨率的设计画布。100% 缩放表示完整适应窗口，50%–150% 可调整画面大小，放大后可滚动查看。另可调整播放器高度或恢复自动适应窗口。
- Card 默认竖屏 1080×1920，Arrow 和春节卡牌默认横屏 1920×1080。可在网页随时调整，按游戏保存在当前浏览器 localStorage，不会同步到其他设备；切换比例、缩放或收起设置均不会重启游戏。可一键恢复本游戏默认设置。
- 页面级适配不修改 Unity 内部 UI 锚点或相机逻辑；如果游戏本身没有按比例布局，仍需在 Unity 项目内改善。

- 先读取资源清单，再获取真实 HTML，拒绝 Vite SPA 回退页面；HEAD 检查构建资源，缺失时不创建 iframe。
- 检查超时 25 秒；入口打开超时 60 秒。重试会销毁旧 iframe 并创建新实例。
- 离开运行页会卸载 iframe、取消请求、定时器、观察器和消息监听。不会同时预加载多个 Unity 实例。
- 使用 Fullscreen API；系统全屏不可用或被拒绝时，降级到铺满窗口模式，始终提供退出按钮。iPhone Safari 的支持需实机确认。
- HTML 入口 onLoad 不能证明 Unity 完成初始化；Unity 内部内存/渲染错误以原始加载页提示为准，门户另提供说明与重新加载按钮。

## 手机端验收

电脑与手机连接同一 Wi-Fi，在电脑运行：

```powershell
npm.cmd run dev -- --host 0.0.0.0
ipconfig
```

用 Android Chrome / iPhone Safari 打开 `http://电脑的局域网IPv4地址:5173/`，不要用手机的 localhost。若 Windows 防火墙询问，只允许所需的专用网络访问。

检查导航展开、双列卡片、搜索/分类/空状态、详情按钮、两款真实游戏加载与触控、横竖屏旋转、全屏/退出、重启、返回详情和重新进入。桌面 Chrome 开发者工具设备模式可检查布局，但不替代 Safari、触控、内存与 WebGL 实机测试。较旧手机可能因原始 Unity 构建内存要求而无法运行。

## 已执行与待验收

```powershell
node --test scripts/verify.test.js
node scripts/verify-render.js
node scripts/verify-client.js
node scripts/verify-interactions.js
node scripts/verify-http.js
npm.cmd run build
```

自动检查涵盖组合过滤、空分类、未知 ID、两套 Unity 完整资源、缺失入口、HTML5 静态依赖校验、React 页面渲染及 8 个 HTTP 路由。临时测试夹具不进入游戏注册表，也不进入 public 或 dist。

另通过 jsdom 组件交互测试覆盖顶部导航与页面分类同步、中文 IME 组词及选词 Enter、搜索、自定义尺寸与横竖屏切换、设置恢复/存储、iframe 不因设置更新而重建、显示适配器的添加与清理。jsdom 为开发测试依赖，不进入网站运行包；它不提供真实 GPU、全屏或系统输入法环境，仍需实际浏览器验收。

当前环境没有可用的浏览器自动化通道，因此未完成 Windows Chrome 实际试玩、全屏按钮交互、截图视觉检查、Android 与 iPhone Safari 实机验收；不能将资源存在及 HTTP 成功等同于引擎已运行成功。

渲染检查使用独立的 `node_modules/.vite-render-check` 缓存并关闭测试实例的 devtools，避免第二个 Vite 实例覆盖运行中开发服务器的预构建依赖，引起前端模块 504 和白屏。`verify-client.js` 在渲染检查前后均检查了实际开发服务器的前端模块链。

未解决事项：真实截图待补充；真实 HTML5 游戏待接入；两套 Unity 的移动端性能、方向及全屏体验待实机确认；没有真实热度统计。

## 未来服务器部署

本次未购买服务器、发布公网或接入第三方服务。未来静态托管 dist 时，门户路由可回退至根 index.html，但 `/games/` 和 `/images/` 下缺失资源必须返回 404，不能回退门户 HTML。`.wasm` 应使用 `application/wasm`。若后续导出使用 gzip/Brotli 构建，服务器必须提供匹配 Content-Encoding 与 MIME；Vite 当前未额外添加压缩游戏的响应配置，现有两套构建为未压缩文件。生产缓存策略应使入口与资源清单及时刷新，构建资源和目录名称保持一致。
