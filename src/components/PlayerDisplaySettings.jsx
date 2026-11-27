import { useState } from "react";
export default function PlayerDisplaySettings({ display, onChange, onReset }) {
  const [width, setWidth] = useState(String(display.width));
  const [height, setHeight] = useState(String(display.height));
  const [error, setError] = useState("");
  function size(w, h) {
    setWidth(String(w));
    setHeight(String(h));
    setError("");
    onChange({ width: w, height: h });
  }
  function apply(event) {
    event.preventDefault();
    const w = Number(width),
      h = Number(height);
    if (
      !Number.isInteger(w) ||
      !Number.isInteger(h) ||
      w < 240 ||
      h < 240 ||
      w > 3840 ||
      h > 3840
    ) {
      setError("宽高请输入 240–3840 之间的整数。");
      return;
    }
    size(w, h);
  }
  return (
    <div className="display-settings" id="display-settings">
      <div className="display-presets">
        <strong>画面比例</strong>
        <button
          type="button"
          aria-pressed={display.width === 1920 && display.height === 1080}
          onClick={() => size(1920, 1080)}
        >
          横屏 1920 × 1080
        </button>
        <button
          type="button"
          aria-pressed={display.width === 1080 && display.height === 1920}
          onClick={() => size(1080, 1920)}
        >
          竖屏 1080 × 1920
        </button>
        <button
          type="button"
          onClick={() => size(display.height, display.width)}
        >
          交换宽高
        </button>
      </div>
      <form onSubmit={apply} className="display-custom">
        <label>
          画面宽度
          <input
            type="number"
            min="240"
            max="3840"
            step="1"
            required
            value={width}
            onChange={(e) => setWidth(e.target.value)}
          />
        </label>
        <span>×</span>
        <label>
          画面高度
          <input
            type="number"
            min="240"
            max="3840"
            step="1"
            required
            value={height}
            onChange={(e) => setHeight(e.target.value)}
          />
        </label>
        <button type="submit">应用比例</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <div className="display-sliders">
        <label>
          画面缩放 <output>{display.zoom}%</output>
          <input
            type="range"
            min="50"
            max="150"
            step="5"
            value={display.zoom}
            onChange={(e) => onChange({ zoom: Number(e.target.value) })}
          />
        </label>
        <label>
          播放器高度{" "}
          <output>
            {display.stageHeight ? `${display.stageHeight}px` : "跟随窗口"}
          </output>
          <input
            type="range"
            min="320"
            max="1080"
            step="20"
            value={display.stageHeight || 720}
            onChange={(e) => onChange({ stageHeight: Number(e.target.value) })}
          />
        </label>
      </div>
      <div className="display-setting-footer">
        <button
          type="button"
          onClick={() => onChange({ zoom: 100, stageHeight: 0 })}
        >
          自动适应窗口
        </button>
        <button
          type="button"
          onClick={() => {
            const defaults = onReset();
            setWidth(String(defaults.width));
            setHeight(String(defaults.height));
            setError("");
          }}
        >
          恢复本游戏默认设置
        </button>
        <span>
          自动保存在当前浏览器；调整不会重启游戏。尺寸用于画面比例，实际清晰度由游戏和设备决定。
        </span>
      </div>
    </div>
  );
}
