const size = 32;

function point(u: number, v: number) {
  const z = 0.86 * Math.exp(-((u + 0.24) ** 2 * 3.5 + (v + 0.12) ** 2 * 3.2))
    + 0.42 * Math.exp(-((u - 0.58) ** 2 * 7 + (v - 0.45) ** 2 * 6));
  return [250 + (u - v) * 98, 242 + (u + v) * 43 - z * 132];
}

function line(fixed: number, vertical: boolean) {
  return Array.from({ length: 65 }, (_, i) => {
    const moving = -1 + i / 32;
    const [x, y] = vertical ? point(fixed, moving) : point(moving, fixed);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}

export function ModelSurface() {
  return (
    <div className="model-panel" role="img" aria-label="Illustrative machine learning surface plot">
      <div className="model-top"><span><i /> MODEL VISUALIZATION</span><span>FIG. 01</span></div>
      <svg className="surface-svg" viewBox="0 0 500 320" aria-hidden="true">
        <defs>
          <linearGradient id="surface-line" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="48%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
          <radialGradient id="surface-glow">
            <stop offset="0%" stopColor="#2563eb" stopOpacity=".28" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="250" cy="205" rx="225" ry="115" fill="url(#surface-glow)" />
        <g stroke="#53729e" strokeWidth=".7" opacity=".42" fill="none">
          {Array.from({ length: 11 }, (_, i) => {
            const t = -1 + i / 5;
            return <path key={i} d={`M${250 + (t + 1) * 98},${242 + (t - 1) * 43} L${250 + (t - 1) * 98},${242 + (t + 1) * 43} M${250 + (-1 - t) * 98},${242 + (-1 + t) * 43} L${250 + (1 - t) * 98},${242 + (1 + t) * 43}`} />;
          })}
        </g>
        <g fill="none" stroke="url(#surface-line)" strokeWidth="1.15" strokeLinejoin="round">
          {Array.from({ length: size + 1 }, (_, i) => {
            const t = -1 + 2 * i / size;
            return <path key={`u${i}`} d={line(t, true)} opacity=".8" />;
          })}
          {Array.from({ length: size + 1 }, (_, i) => {
            const t = -1 + 2 * i / size;
            return <path key={`v${i}`} d={line(t, false)} opacity=".88" />;
          })}
        </g>
        <g fill="#b9edff">
          {[[-.35,-.15],[-.1,.05],[.55,.42]].map(([u,v], i) => {
            const [x,y] = point(u,v);
            return <circle key={i} cx={x} cy={y} r="3" />;
          })}
        </g>
      </svg>
      <div className="model-bottom"><span><b /> Surface plot</span><span>AI / ML STUDIES</span></div>
    </div>
  );
}
