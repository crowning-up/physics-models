/* 模型配套动图：全部使用内联 SVG + SMIL，离线可用 */
const Anim = (() => {
  const C = {
    ink: "#1D1F27",
    red: "#C8372D",
    blue: "#2563EB",
    amber: "#D97706",
    violet: "#7C3AED",
    teal: "#0F8B8D",
    gray: "#8B909C",
    green: "#16A34A"
  };

  const txt = (x, y, s, size = 12, fill = "ink", anchor = "start", weight = 400) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${C[fill] || fill}" text-anchor="${anchor}" font-weight="${weight}">${s}</text>`;

  const arrow = (t, x1, y1, x2, y2, color = "ink", w = 2.2) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C[color] || color}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#ar-${t}-${color})"/>`;

  const wrap = (t, label, body) => {
    const defs = Object.keys(C).map(k =>
      `<marker id="ar-${t}-${k}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${C[k]}"/></marker>`
    ).join("");
    return `<svg class="anim-svg" viewBox="0 0 640 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">
      <rect width="640" height="340" rx="18" fill="#FDFBFB"/>
      <defs>${defs}</defs>
      ${body}
    </svg>`;
  };

  const fns = {};

  fns.overall = () => wrap("overall", "整体法与隔离法动图", `
    <line x1="80" y1="275" x2="560" y2="275" stroke="#D8D1CE" stroke-width="3"/>
    <rect x="205" y="195" width="70" height="60" rx="9" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
    <rect x="355" y="195" width="70" height="60" rx="9" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
    <line x1="275" y1="225" x2="355" y2="225" stroke="${C.ink}" stroke-width="2.5"/>
    ${txt(240, 233, "A", 18, "ink", "middle", 800)}
    ${txt(390, 233, "B", 18, "ink", "middle", 800)}
    ${txt(320, 210, "内力相互抵消", 11, "gray", "middle")}
    <rect x="172" y="168" width="286" height="112" rx="26" fill="none" stroke="${C.red}" stroke-width="2.5" stroke-dasharray="8 6">
      <animate attributeName="opacity" values=".25;1;.25" dur="2.4s" repeatCount="indefinite"/>
    </rect>
    ${txt(315, 148, "整体：a 相同", 14, "red", "middle", 800)}
    ${arrow("overall", 440, 225, 545, 225, "red", 2.8)}
    ${txt(552, 231, "F", 18, "red", "start", 800)}
    ${txt(320, 310, "先整体求加速度，再隔离求绳张力 / 压力", 12, "ink", "middle")}
  `);

  fns.force = () => wrap("force", "受力分析动图", `
    <line x1="90" y1="270" x2="550" y2="270" stroke="#D8D1CE" stroke-width="3"/>
    <rect x="280" y="185" width="80" height="70" rx="10" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
    ${txt(320, 226, "m", 20, "ink", "middle", 800)}
    <g opacity="0">
      <animate attributeName="opacity" values="0;1" dur="0.5s" begin="0s" fill="freeze"/>
      ${arrow("force", 320, 255, 320, 325, "red", 2.5)}
      ${txt(332, 305, "mg", 14, "red", "start", 700)}
    </g>
    <g opacity="0">
      <animate attributeName="opacity" values="0;1" dur="0.5s" begin="0.35s" fill="freeze"/>
      ${arrow("force", 320, 185, 320, 115, "blue", 2.5)}
      ${txt(332, 135, "N", 14, "blue", "start", 700)}
    </g>
    <g opacity="0">
      <animate attributeName="opacity" values="0;1" dur="0.5s" begin="0.7s" fill="freeze"/>
      ${arrow("force", 280, 220, 200, 220, "amber", 2.5)}
      ${txt(196, 205, "f", 14, "amber", "end", 700)}
    </g>
    <g opacity="0">
      <animate attributeName="opacity" values="0;1" dur="0.5s" begin="1.05s" fill="freeze"/>
      ${arrow("force", 360, 215, 455, 215, "green", 2.5)}
      ${txt(462, 221, "F", 14, "green", "start", 700)}
    </g>
    ${txt(320, 30, "按顺序找力，每个力都要能找到施力物体", 12, "ink", "middle")}
  `);

  fns.incline = () => wrap("incline", "斜面模型动图", `
    <polygon points="110,280 500,280 500,110" fill="#FBF7F5" stroke="${C.ink}" stroke-width="2.5"/>
    <line x1="500" y1="110" x2="110" y2="280" stroke="${C.ink}" stroke-width="3"/>
    ${txt(150, 270, "θ", 18, "ink", "middle", 800)}
    ${txt(392, 170, "μ", 18, "red", "middle", 800)}
    <g>
      <rect x="-27" y="-18" width="54" height="36" rx="7" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
      <text x="0" y="6" font-size="16" fill="${C.ink}" text-anchor="middle" font-weight="800">m</text>
      <animateMotion path="M 405 135 L 210 245" rotate="auto" dur="3s" repeatCount="indefinite"/>
    </g>
    ${txt(320, 312, "沿斜面方向：mg sinθ − f = ma", 12, "ink", "middle")}
  `);

  fns.conveyor = () => wrap("conveyor", "传送带动图", `
    <line x1="160" y1="170" x2="480" y2="170" stroke="#E8DFDB" stroke-width="12" stroke-linecap="round"/>
    <line x1="160" y1="240" x2="480" y2="240" stroke="#E8DFDB" stroke-width="12" stroke-linecap="round"/>
    <line x1="160" y1="170" x2="480" y2="170" stroke="#C8BCB7" stroke-width="5" stroke-dasharray="16 13">
      <animate attributeName="stroke-dashoffset" values="0;-29" dur="1.1s" repeatCount="indefinite"/>
    </line>
    <line x1="160" y1="240" x2="480" y2="240" stroke="#C8BCB7" stroke-width="5" stroke-dasharray="16 13">
      <animate attributeName="stroke-dashoffset" values="0;-29" dur="1.1s" repeatCount="indefinite"/>
    </line>
    <circle cx="160" cy="205" r="35" fill="#F6F1EF" stroke="${C.ink}" stroke-width="2.5"/>
    <circle cx="480" cy="205" r="35" fill="#F6F1EF" stroke="${C.ink}" stroke-width="2.5"/>
    <circle cx="160" cy="205" r="6" fill="${C.ink}"/>
    <circle cx="480" cy="205" r="6" fill="${C.ink}"/>
    ${arrow("conveyor", 190, 200, 300, 200, "amber", 2.4)}
    ${txt(245, 188, "v带", 12, "amber", "middle", 800)}
    <g transform="translate(242 153)">
      <g>
        <rect x="-34" y="-17" width="68" height="34" rx="7" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
        <text x="0" y="6" font-size="15" fill="${C.ink}" text-anchor="middle" font-weight="800">物块</text>
        <animateTransform attributeName="transform" type="translate" values="0 0;110 0;110 0" keyTimes="0;0.72;1" dur="4s" repeatCount="indefinite"/>
      </g>
    </g>
    ${txt(320, 306, "比较 v物 与 v带 → 判断摩擦力方向；注意是否共速", 12, "ink", "middle")}
  `);

  fns.board = () => wrap("board", "板块模型动图", `
    <line x1="90" y1="280" x2="550" y2="280" stroke="#D8D1CE" stroke-width="3"/>
    <g>
      <rect x="155" y="232" width="330" height="34" rx="7" fill="#F2EDEA" stroke="${C.ink}" stroke-width="2.5"/>
      <text x="320" y="255" font-size="14" fill="${C.ink}" text-anchor="middle" font-weight="700">长木板 M</text>
      <animateTransform attributeName="transform" type="translate" values="0 0;45 0;45 0" keyTimes="0;0.7;1" dur="4s" repeatCount="indefinite"/>
    </g>
    <g transform="translate(225 211)">
      <g>
        <rect x="-34" y="-21" width="68" height="42" rx="7" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
        <text x="0" y="6" font-size="14" fill="${C.ink}" text-anchor="middle" font-weight="700">滑块 m</text>
        ${arrow("board", 48, -2, 95, -2, "red", 2.3)}
        ${txt(96, -8, "v₀", 12, "red", "start", 700)}
        <animateTransform attributeName="transform" type="translate" values="0 0;120 0;120 0" keyTimes="0;0.7;1" dur="4s" repeatCount="indefinite"/>
      </g>
    </g>
    ${txt(320, 310, "地面光滑：mv₀=(m+M)v；Q=f·s相对", 12, "ink", "middle")}
  `);

  fns.spring = () => wrap("spring", "弹簧模型动图", `
    <line x1="95" y1="135" x2="95" y2="285" stroke="${C.ink}" stroke-width="3"/>
    ${[150, 177, 204, 231].map(y => `<line x1="95" y1="${y}" x2="118" y2="${y - 12}" stroke="${C.gray}" stroke-width="2"/>`).join("")}
    <g transform="translate(95 210)">
      <g>
        <path d="M0 0 L12 0 L22 -17 L32 17 L42 -17 L52 17 L62 -17 L72 17 L82 -17 L92 17 L102 -17 L112 17 L122 0 L150 0" fill="none" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>
        <animateTransform attributeName="transform" type="scale" values="1 1;1.4 1;1 1" dur="4s" repeatCount="indefinite"/>
      </g>
    </g>
    <g transform="translate(277 210)">
      <g>
        <rect x="-27" y="-27" width="54" height="54" rx="9" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
        <text x="0" y="7" font-size="17" fill="${C.ink}" text-anchor="middle" font-weight="800">m</text>
        <animateTransform attributeName="transform" type="translate" values="0 0;60 0;0 0" dur="4s" repeatCount="indefinite"/>
      </g>
    </g>
    ${txt(255, 155, "k", 16, "red", "middle", 800)}
    ${txt(320, 308, "F=kx；最大速度在合力为零处，最大伸长在 v=0 处", 12, "ink", "middle")}
  `);

  fns.projectile = () => wrap("projectile", "平抛运动动图", `
    <line x1="60" y1="300" x2="590" y2="300" stroke="#D8D1CE" stroke-width="3"/>
    <rect x="82" y="111" width="88" height="11" rx="5" fill="#F2EDEA" stroke="${C.gray}" stroke-width="1.6"/>
    <line x1="70" y1="100" x2="70" y2="300" stroke="${C.ink}" stroke-width="2" marker-start="url(#ar-projectile-ink)" marker-end="url(#ar-projectile-ink)"/>
    ${txt(48, 205, "h", 18, "ink", "middle", 800)}
    <path d="M 140 100 Q 340 100 540 300" fill="none" stroke="#E3D6D2" stroke-width="2" stroke-dasharray="6 7"/>
    ${arrow("projectile", 155, 100, 232, 100, "red", 2.4)}
    ${txt(236, 104, "v₀", 13, "red", "start", 700)}
    <g>
      <circle r="11" fill="${C.red}" opacity=".92"/>
      <animateMotion path="M 140 100 Q 340 100 540 300" dur="2.5s" repeatCount="indefinite"/>
    </g>
    ${txt(390, 48, "水平：匀速", 12, "gray", "middle")}
    ${txt(390, 70, "竖直：自由落体", 12, "gray", "middle")}
    ${txt(320, 324, "时间由高度决定：t=√(2h/g)", 12, "ink", "middle")}
  `);

  fns.circular = () => wrap("circular", "圆周运动动图", `
    <circle cx="320" cy="170" r="100" fill="none" stroke="#E3D6D2" stroke-width="2" stroke-dasharray="6 7"/>
    <circle cx="320" cy="170" r="5" fill="${C.ink}"/>
    <g>
      <line x1="320" y1="170" x2="420" y2="170" stroke="${C.gray}" stroke-width="2"/>
      <line x1="420" y1="170" x2="330" y2="170" stroke="${C.red}" stroke-width="2.4" marker-end="url(#ar-circular-red)"/>
      <circle cx="420" cy="170" r="12" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
      <animateTransform attributeName="transform" type="rotate" from="0 320 170" to="360 320 170" dur="3.2s" repeatCount="indefinite"/>
    </g>
    ${txt(370, 155, "r", 16, "ink", "middle", 700)}
    ${txt(320, 320, "F向=mv²/r，方向始终指向圆心", 12, "ink", "middle")}
  `);

  fns.orbit = () => wrap("orbit", "万有引力与卫星动图", `
    <circle cx="320" cy="170" r="120" fill="none" stroke="#D8E2FB" stroke-width="2" stroke-dasharray="7 8"/>
    <circle cx="320" cy="170" r="44" fill="#EDF3FF" stroke="${C.blue}" stroke-width="2.5"/>
    ${txt(320, 177, "地球 M", 13, "blue", "middle", 800)}
    <g>
      <circle cx="440" cy="170" r="10" fill="${C.violet}"/>
      <animateTransform attributeName="transform" type="rotate" from="0 320 170" to="360 320 170" dur="6s" repeatCount="indefinite"/>
    </g>
    ${txt(390, 156, "r", 16, "ink", "middle", 700)}
    ${txt(320, 320, "GMm/r² = mv²/r = m(4π²/T²)r", 12, "ink", "middle")}
  `);

  fns.fluid = () => {
    const rows = [128, 168, 208, 248];
    const phases = [0, 0.7, 1.4];
    const particles = rows.flatMap((y, ri) => phases.map((ph, pi) => {
      const delay = -((ri * 0.25 + ph) % 2.1);
      return `<circle r="${ri % 2 ? 6 : 7}" fill="${pi === 1 ? "#60A5FA" : C.blue}" opacity=".8">
        <animateMotion path="M 70 ${y} L 475 ${y}" dur="2.1s" begin="${delay.toFixed(2)}s" repeatCount="indefinite"/>
      </circle>`;
    })).join("");
    return wrap("fluid", "流体模型动图", `
      <rect x="58" y="98" width="424" height="176" rx="48" fill="#F3F8FF" stroke="#E2ECFB" stroke-width="1.5"/>
      <line x1="500" y1="55" x2="500" y2="300" stroke="${C.ink}" stroke-width="5"/>
      ${[80, 110, 140, 170, 200, 230, 260, 290].map(y => `<line x1="500" y1="${y}" x2="522" y2="${y - 14}" stroke="${C.gray}" stroke-width="1.8"/>`).join("")}
      ${particles}
      ${txt(80, 90, "连续流体", 13, "gray", "start", 700)}
      ${txt(476, 90, "墙面", 13, "ink", "middle", 700)}
      ${arrow("fluid", 502, 180, 590, 180, "red", 2.6)}
      ${txt(550, 166, "F=ρSv²", 12, "red", "middle", 700)}
      ${txt(320, 322, "取 Δt 内一小段水柱：Δm=ρSvΔt", 12, "ink", "middle")}
    `);
  };

  fns.collision = () => wrap("collision", "碰撞模型动图", `
    <line x1="90" y1="240" x2="550" y2="240" stroke="#D8D1CE" stroke-width="3"/>
    <g>
      <circle cx="180" cy="160" r="25" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
      ${txt(180, 167, "m₁", 14, "ink", "middle", 800)}
      <animateTransform attributeName="transform" type="translate" values="0 0;120 0;120 0;0 0" keyTimes="0;0.4;0.55;1" dur="3s" repeatCount="indefinite"/>
    </g>
    <g>
      <circle cx="460" cy="160" r="25" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
      ${txt(460, 167, "m₂", 14, "ink", "middle", 800)}
      <animateTransform attributeName="transform" type="translate" values="0 0;-120 0;-120 0;0 0" keyTimes="0;0.4;0.55;1" dur="3s" repeatCount="indefinite"/>
    </g>
    ${arrow("collision", 95, 195, 160, 195, "gray", 2)}
    ${arrow("collision", 545, 195, 480, 195, "gray", 2)}
    ${txt(320, 312, "动量守恒；弹性碰撞动能守恒，完全非弹性碰撞共速", 12, "ink", "middle")}
  `);

  fns.recoil = () => wrap("recoil", "人船模型动图", `
    ${[0, 1, 2, 3].map(i => `<path d="M 90 ${255 + i * 16} q 30 -10 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0" fill="none" stroke="#D8E2FB" stroke-width="2"/>`).join("")}
    <g>
      <path d="M260 210 L405 210 L432 250 L232 250 Z" fill="#F2EDEA" stroke="${C.ink}" stroke-width="2.5"/>
      ${txt(332, 238, "船 M", 12, "ink", "middle", 700)}
      <animateTransform attributeName="transform" type="translate" values="0 0;38 0;38 0;0 0" keyTimes="0;0.45;0.65;1" dur="4s" repeatCount="indefinite"/>
    </g>
    <g>
      <circle cx="330" cy="168" r="15" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
      <line x1="330" y1="184" x2="330" y2="210" stroke="${C.ink}" stroke-width="2.5"/>
      ${txt(352, 164, "人 m", 12, "ink", "start", 700)}
      <animateTransform attributeName="transform" type="translate" values="0 0;-72 0;-72 0;0 0" keyTimes="0;0.45;0.65;1" dur="4s" repeatCount="indefinite"/>
    </g>
    ${txt(320, 320, "初动量为零：m s人 = M s船，s人+s船=L", 12, "ink", "middle")}
  `);

  fns.deflect = () => wrap("deflect", "带电粒子在电场中偏转动图", `
    <rect x="220" y="108" width="270" height="16" rx="4" fill="#D8D8D8" stroke="${C.gray}" stroke-width="1.2"/>
    <rect x="220" y="238" width="270" height="16" rx="4" fill="#D8D8D8" stroke="${C.gray}" stroke-width="1.2"/>
    <line x1="70" y1="181" x2="540" y2="181" stroke="#E6DEDA" stroke-width="1.5" stroke-dasharray="5 6"/>
    ${arrow("deflect", 300, 230, 300, 140, "blue", 2)}
    ${arrow("deflect", 410, 230, 410, 140, "blue", 2)}
    ${txt(438, 190, "E", 16, "blue", "start", 800)}
    <path d="M 90 181 L 230 181 Q 360 181 530 150" fill="none" stroke="#C9D9F8" stroke-width="2.5" stroke-dasharray="5 6"/>
    <g>
      <circle r="8" fill="${C.red}"/>
      <text x="0" y="4" font-size="11" fill="#fff" text-anchor="middle" font-weight="800">+</text>
      <animateMotion path="M 90 181 L 230 181 Q 360 181 530 150" dur="2.6s" repeatCount="indefinite"/>
    </g>
    ${txt(320, 314, "沿板方向匀速，垂直板方向匀加速：y=½at²", 12, "ink", "middle")}
  `);

  fns.magnetic = () => {
    const crosses = [[220, 90], [300, 90], [380, 90], [460, 90], [220, 170], [300, 170], [380, 170], [460, 170], [220, 250], [300, 250], [380, 250], [460, 250]]
      .map(([x, y]) => `<text x="${x}" y="${y}" font-size="22" fill="#C9C3E8" text-anchor="middle">×</text>`).join("");
    return wrap("magnetic", "带电粒子在磁场中圆周运动动图", `
      <rect x="170" y="48" width="320" height="248" rx="14" fill="#F7F3FF" stroke="#D9CEF5" stroke-width="2"/>
      ${crosses}
      <circle cx="330" cy="172" r="88" fill="none" stroke="${C.violet}" stroke-width="2" stroke-dasharray="7 7"/>
      <circle cx="330" cy="172" r="5" fill="${C.ink}"/>
      <g>
        <circle cx="418" cy="172" r="11" fill="#fff" stroke="${C.violet}" stroke-width="2.5"/>
        ${txt(418, 176, "+q", 9, "violet", "middle", 800)}
        <animateTransform attributeName="transform" type="rotate" from="0 330 172" to="360 330 172" dur="4s" repeatCount="indefinite"/>
      </g>
      ${txt(320, 322, "洛伦兹力提供向心力：r=mv/(qB)，T=2πm/(qB)", 12, "ink", "middle")}
      ${txt(320, 40, "B 垂直纸面向里", 12, "violet", "middle", 700)}
    `);
  };

  fns.singlerod = () => wrap("singlerod", "电磁感应单杆动图", `
    <line x1="100" y1="130" x2="560" y2="130" stroke="${C.ink}" stroke-width="3"/>
    <line x1="100" y1="250" x2="560" y2="250" stroke="${C.ink}" stroke-width="3"/>
    <rect x="79" y="145" width="42" height="90" rx="6" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
    ${txt(100, 195, "R", 16, "ink", "middle", 800)}
    ${txt(320, 100, "B（向下）", 12, "violet", "middle", 700)}
    <g>
      <line x1="310" y1="112" x2="310" y2="268" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>
      ${arrow("singlerod", 330, 200, 440, 200, "red", 2.6)}
      ${txt(380, 185, "v", 13, "red", "middle", 800)}
      <animateTransform attributeName="transform" type="translate" values="0 0;95 0;95 0" keyTimes="0;0.75;1" dur="4s" repeatCount="indefinite"/>
    </g>
    ${arrow("singlerod", 250, 130, 160, 130, "blue", 2)}
    ${arrow("singlerod", 160, 250, 210, 250, "blue", 2)}
    ${txt(180, 116, "I", 13, "blue", "middle", 800)}
    ${txt(320, 318, "E=BLv，I=E/(R+r)，最大速度时 F外=F安", 12, "ink", "middle")}
  `);

  fns.gas = () => {
    const jiggle = [0, 1, 2, 3, 4].map(i => {
      const x = 185 + i * 42;
      const y = 175 + (i % 2) * 35;
      const dx = i % 2 ? 12 : -10;
      const dy = i % 3 ? -8 : 9;
      return `<circle cx="${x}" cy="${y}" r="6" fill="${C.teal}" opacity=".75">
        <animateTransform attributeName="transform" type="translate" values="0 0;${dx} ${dy};0 0" dur="${2.3 + i * 0.2}s" repeatCount="indefinite"/>
      </circle>`;
    }).join("");
    return wrap("gas", "气体状态变化与活塞动图", `
      <line x1="145" y1="138" x2="500" y2="138" stroke="${C.ink}" stroke-width="3"/>
      <line x1="145" y1="248" x2="500" y2="248" stroke="${C.ink}" stroke-width="3"/>
      <line x1="145" y1="248" x2="145" y2="138" stroke="${C.ink}" stroke-width="3"/>
      <rect x="145" y="138" width="350" height="110" fill="#F0FAF9"/>
      ${jiggle}
      <g>
        <rect x="422" y="132" width="18" height="122" rx="5" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
        <line x1="440" y1="193" x2="480" y2="193" stroke="${C.ink}" stroke-width="3.5"/>
        <animateTransform attributeName="transform" type="translate" values="0 0;42 0;42 0;0 0" keyTimes="0;0.45;0.65;1" dur="4s" repeatCount="indefinite"/>
      </g>
      ${txt(490, 125, "活塞", 12, "gray", "middle")}
      ${txt(320, 320, "密闭气体：受力平衡求 p，再列 pV/T=常量", 12, "ink", "middle")}
    `);
  };

  fns.photoelectric = () => {
    const photons = [220, 330, 440].map((x, i) => `<circle r="5" fill="${C.amber}">
      <animateMotion path="M ${x} 30 L ${x} 242" dur="1.6s" begin="${i * 0.35}s" repeatCount="indefinite"/>
    </circle>`).join("");
    const electrons = [255, 365, 475].map((x, i) => `<g>
      <circle cx="${x}" cy="235" r="7" fill="${C.blue}"/>
      <text x="${x}" y="239" font-size="9" fill="#fff" text-anchor="middle" font-weight="800">−</text>
      <animateTransform attributeName="transform" type="translate" values="0 0;-18 -170" dur="1.8s" begin="${i * 0.45}s" repeatCount="indefinite"/>
    </g>`).join("");
    return wrap("photoelectric", "光电效应动图", `
      <rect x="120" y="250" width="410" height="28" rx="5" fill="#A9ADB7" stroke="${C.gray}" stroke-width="1.5"/>
      ${txt(320, 296, "金属", 13, "ink", "middle", 800)}
      ${photons}
      ${electrons}
      ${txt(320, 78, "光子 hν", 13, "amber", "middle", 800)}
      ${txt(445, 120, "光电子", 13, "blue", "middle", 800)}
      ${txt(320, 326, "ν > ν₀ 才发生：Ek = hν − W₀", 12, "ink", "middle")}
    `);
  };

  fns.energylevels = () => wrap("energylevels", "原子能级跃迁动图", `
    <line x1="150" y1="82" x2="500" y2="82" stroke="${C.ink}" stroke-width="2.4"/>
    <line x1="150" y1="142" x2="500" y2="142" stroke="${C.ink}" stroke-width="2.4"/>
    <line x1="150" y1="214" x2="500" y2="214" stroke="${C.ink}" stroke-width="2.4"/>
    <line x1="150" y1="284" x2="500" y2="284" stroke="${C.ink}" stroke-width="2.4"/>
    ${txt(130, 87, "n=4", 12, "gray", "end")}
    ${txt(130, 147, "n=3", 12, "gray", "end")}
    ${txt(130, 219, "n=2", 12, "gray", "end")}
    ${txt(130, 289, "n=1", 12, "gray", "end")}
    <line x1="300" y1="150" x2="300" y2="276" stroke="${C.red}" stroke-width="2.2" marker-end="url(#ar-energylevels-red)"/>
    <line x1="390" y1="276" x2="390" y2="150" stroke="${C.blue}" stroke-width="2.2" marker-end="url(#ar-energylevels-blue)"/>
    ${txt(210, 210, "发射 hν", 12, "red", "middle", 700)}
    ${txt(462, 210, "吸收 hν", 12, "blue", "start", 700)}
    <circle r="7" fill="${C.red}">
      <animateMotion path="M 300 142 L 300 284" dur="2.2s" repeatCount="indefinite"/>
    </circle>
    <circle r="7" fill="${C.blue}">
      <animateMotion path="M 390 284 L 390 142" dur="2.2s" begin="1.1s" repeatCount="indefinite"/>
    </circle>
    ${txt(320, 326, "跃迁光子能量：hν = Eₘ − Eₙ", 12, "ink", "middle")}
  `);

  return {
    render(type) {
      return fns[type] ? fns[type]() : "";
    }
  };
})();

window.Anim = Anim;
