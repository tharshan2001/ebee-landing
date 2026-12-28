// Step 3: a daytime street scene. The Ebee van drives in, stops at a house, and the courier carries the parcel to the door.
// Everything is drawn from one number, p (0 to 1), so scrolling can play it forwards and backwards.

const rng = (seed: number) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

// The skyline, trees and houses are generated once from fixed seeds, so server and browser draw the same scene.
const SKYLINE = (() => {
  const r = rng(7), out: { x: number; w: number; h: number; lit: number[] }[] = [];
  for (let x = -20; x < 1500; ) { const w = 34 + r() * 42, h = 40 + r() * 95; out.push({ x, w, h, lit: [r(), r(), r()] }); x += w + 4 + r() * 10; }
  return out;
})();
const STREET = (() => {
  const r = rng(21), out: { x: number; kind: "tree" | "house"; s: number }[] = [];
  for (let x = 20; x < 1500; x += 95 + r() * 70) out.push({ x, kind: r() > 0.45 ? "tree" : "house", s: 0.8 + r() * 0.5 });
  return out;
})();
const DASHES = Array.from({ length: 22 }, (_, i) => i * 80);

const GROUND = 296;      // where the van's tyres meet the road
const TRUCK_X = 235;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Parts = Record<"far" | "mid" | "road" | "house" | "truck" | "wheels" | "courier" | "legs" | "arms" | "carry" | "drop" | "tag", SVGElement[]>;
const cache = new WeakMap<Element, Parts>();
const parts = (root: Element): Parts => {
  let c = cache.get(root);
  if (!c) {
    const get = (cls: string) => Array.from(root.querySelectorAll<SVGElement>(`.d-${cls}`));
    c = { far: get("far"), mid: get("mid"), road: get("road"), house: get("house"), truck: get("truck"), wheels: get("wheel"), courier: get("courier"), legs: get("leg"), arms: get("arm"), carry: get("carry"), drop: get("drop"), tag: get("tag") };
    cache.set(root, c);
  }
  return c;
};

export function drawDelivery(root: Element, p: number) {
  const c = parts(root);
  const d = clamp(p / 0.7);                 // driving
  const pe = 1 - Math.pow(1 - d, 2.4);     // brakes smoothly as it arrives
  const walk = clamp((p - 0.74) / 0.18);   // courier walks to the door
  const drop = clamp((p - 0.92) / 0.05);   // parcel is put down
  const tag = clamp((p - 0.96) / 0.04);

  c.far.forEach((e) => e.setAttribute("transform", `translate(${-pe * 130} 0)`));
  c.mid.forEach((e) => e.setAttribute("transform", `translate(${-pe * 300} 0)`));
  c.road.forEach((e) => e.setAttribute("transform", `translate(${-pe * 600} 0)`));
  c.house.forEach((e) => e.setAttribute("transform", `translate(${410 + (1 - pe) * 600} 250)`));

  const bob = Math.sin(d * 110) * 0.9 * (1 - d);
  c.truck.forEach((e) => e.setAttribute("transform", `translate(${TRUCK_X} ${GROUND + bob})`));
  const deg = (pe * 600 / 13) * (180 / Math.PI);
  c.wheels.forEach((e) => e.setAttribute("transform", `translate(${e.getAttribute("data-cx")} -13) rotate(${deg})`));

  // Courier: steps out beside the cab, walks up to the porch with the parcel.
  const fx = lerp(292, 384, walk), fy = lerp(GROUND - 22, 250, walk);
  c.courier.forEach((e) => {
    e.setAttribute("transform", `translate(${fx} ${fy})`);
    e.setAttribute("opacity", String(clamp((p - 0.7) / 0.04)));
  });
  const swing = walk > 0 && walk < 1 ? Math.sin(walk * 38) * 26 : 0;
  c.legs.forEach((e, i) => e.setAttribute("transform", `rotate(${i ? -swing : swing} 0 -20)`));
  c.arms.forEach((e) => e.setAttribute("transform", `rotate(${drop > 0 ? 18 * drop : 0} 0 -38)`));
  c.carry.forEach((e) => e.setAttribute("opacity", drop >= 0.6 ? "0" : "1"));
  c.drop.forEach((e) => {
    e.setAttribute("opacity", drop > 0.5 ? "1" : "0");
    e.setAttribute("transform", `translate(404 ${250 - 6 * Math.sin(Math.PI * clamp(drop))}) scale(${lerp(0.85, 1, drop)})`);
  });
  c.tag.forEach((e) => { e.setAttribute("opacity", String(tag)); e.setAttribute("transform", `translate(410 ${96 - 6 * tag})`); });
}

export default function DeliveryScene() {
  return (
    <svg className="map" viewBox="0 0 600 340" role="img" aria-label="A delivery van arrives at a house and the courier leaves the parcel at the door">
      <defs>
        <linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E0E3E8" /><stop offset="1" stopColor="#f4f5f7" /></linearGradient>
        <linearGradient id="dbox" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#E0E3E8" /></linearGradient>
        <linearGradient id="dbeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FDC101" stopOpacity=".35" /><stop offset="1" stopColor="#FDC101" stopOpacity="0" /></linearGradient>
        <radialGradient id="dmoon"><stop offset="0" stopColor="#FDC101" stopOpacity=".95" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="600" height="340" fill="url(#dsky)" />
      <circle cx="500" cy="62" r="50" fill="url(#dmoon)" opacity=".7" /><circle cx="500" cy="62" r="15" fill="#FDC101" />
      {[[90, 50, 1], [250, 34, 0.8], [400, 82, 0.9]].map(([x, y, k]) => <g key={x} transform={`translate(${x} ${y}) scale(${k})`} fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="30" ry="9" /><ellipse cx="-14" cy="-7" rx="15" ry="9" /><ellipse cx="9" cy="-9" rx="17" ry="10" /></g>)}

      {/* Far skyline */}
      <g className="d-far">
        {SKYLINE.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={232 - b.h} width={b.w} height={b.h + 20} fill="#1E2329" fillOpacity=".16" />
            {b.lit.map((v, k) => v > 0.45 && <rect key={k} x={b.x + 6 + k * 12} y={232 - b.h + 10 + k * 14} width="5" height="6" fill="#E0E3E8" />)}
          </g>
        ))}
      </g>
      {/* Near trees and houses along the pavement */}
      <g className="d-mid">
        {STREET.map((s, i) => s.kind === "tree" ? (
          <g key={i} transform={`translate(${s.x} 244) scale(${s.s})`}>
            <rect x="-2.5" y="-26" width="5" height="26" fill="#1E2329" /><circle cx="0" cy="-38" r="20" fill="#1E2329" fillOpacity=".62" /><circle cx="-12" cy="-30" r="13" fill="#1E2329" fillOpacity=".5" /><circle cx="12" cy="-31" r="14" fill="#1E2329" fillOpacity=".72" />
          </g>
        ) : (
          <g key={i} transform={`translate(${s.x} 244) scale(${s.s})`}>
            <rect x="-26" y="-36" width="52" height="36" fill="#fff" /><path d="M-32 -36L0 -62L32 -36Z" fill="#1E2329" /><rect x="-8" y="-24" width="16" height="24" fill="#FDC101" /><rect x="-21" y="-28" width="9" height="9" fill="#E0E3E8" /><rect x="12" y="-28" width="9" height="9" fill="#E0E3E8" />
          </g>
        ))}
      </g>
      {/* Pavement and road */}
      <rect y="244" width="600" height="14" fill="#E0E3E8" /><rect y="256" width="600" height="3" fill="#1E2329" fillOpacity=".25" />
      <rect y="259" width="600" height="81" fill="#1E2329" />
      <g className="d-road">
        {DASHES.map((x) => <rect key={x} x={x} y="326" width="42" height="4" rx="2" fill="#fff" opacity=".85" />)}
        <rect x="0" y="262" width="1800" height="2" fill="#fff" opacity=".25" />
      </g>

      {/* The destination house */}
      <g className="d-house">
        <rect x="-70" y="-100" width="140" height="100" fill="#fff" />
        <path d="M-84 -100L0 -152L84 -100Z" fill="#1E2329" /><rect x="-84" y="-102" width="168" height="4" fill="#1E2329" />
        <rect x="-58" y="-80" width="30" height="30" rx="2" fill="#E0E3E8" /><path d="M-43 -80V-50M-58 -65H-28" stroke="#fff" strokeWidth="2" />
        <rect x="28" y="-80" width="30" height="30" rx="2" fill="#E0E3E8" /><path d="M43 -80V-50M28 -65H58" stroke="#fff" strokeWidth="2" />
        <rect x="-15" y="-50" width="30" height="50" rx="2" fill="#FDC101" /><circle cx="8" cy="-24" r="2" fill="#FDC101" />
        <rect x="-26" y="0" width="52" height="5" fill="#E0E3E8" />
      </g>
      <g className="d-tag">
        <rect x="-56" y="-16" width="112" height="30" rx="15" fill="#fff" /><circle cx="-36" cy="-1" r="9" fill="#FDC101" />
        <path d="M-40 -1l3 3 6-6" fill="none" stroke="#1E2329" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="6" y="4" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E2329">Delivered</text>
      </g>

      {/* The delivery van, facing right */}
      <g className="d-truck">
        <ellipse cx="-10" cy="3" rx="100" ry="6" fill="#000" opacity=".28" />
        <path d="M70 -34L190 -52V-6Z" fill="url(#dbeam)" />
        <rect x="-96" y="-16" width="170" height="8" rx="2" fill="#1E2329" />
        <rect x="-96" y="-78" width="122" height="62" rx="5" fill="url(#dbox)" />
        <path d="M-60 -76V-18M-30 -76V-18" stroke="#1E2329" strokeOpacity=".08" />
        <rect x="-96" y="-28" width="122" height="8" fill="#FDC101" />
        <rect x="-96" y="-78" width="122" height="3" rx="1.5" fill="#fff" />
        <image href="/mark.svg" x="-82" y="-68" width="32" height="26" />
        <text x="-42" y="-48" fontSize="19" fontWeight="800" fill="#1E2329" fontFamily="sans-serif" letterSpacing="-.5">EBEE</text>
        <rect x="-99" y="-44" width="4" height="12" rx="1" fill="#1E2329" />
        <path d="M24 -16V-66H50Q57 -66 61 -59L75 -38Q77 -34 77 -30V-16Z" fill="#FDC101" />
        <path d="M30 -60H49Q52 -60 54 -57L65 -41H30Z" fill="#1E2329" /><path d="M32 -58H44L36 -43H32Z" fill="#fff" opacity=".22" />
        <path d="M31 -62V-18" stroke="#1E2329" strokeWidth="1" opacity=".7" /><rect x="58" y="-34" width="6" height="2.5" rx="1" fill="#1E2329" />
        <rect x="20" y="-53" width="5" height="14" rx="2" fill="#1E2329" />
        <rect x="70" y="-21" width="13" height="7" rx="2" fill="#1E2329" />
        <ellipse cx="74" cy="-29" rx="3" ry="5" fill="#FDC101" /><path d="M72 -42L77 -38V-33" stroke="#1E2329" strokeWidth="1.5" fill="none" />
        {[-58, 46].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="-13" r="17" fill="#1E2329" />
            <g className="d-wheel" data-cx={cx} transform={`translate(${cx} -13)`}>
              <circle r="13" fill="#1E2329" /><circle r="8" fill="#E0E3E8" /><circle r="2.6" fill="#1E2329" />
              {[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 0V-7" stroke="#1E2329" strokeWidth="1.8" transform={`rotate(${a})`} />)}
            </g>
          </g>
        ))}
      </g>

      {/* Courier carrying the parcel */}
      <g className="d-courier" opacity="0">
        <ellipse cx="0" cy="1" rx="12" ry="2.5" fill="#000" opacity=".28" />
        <g className="d-leg"><path d="M-2 -20V-1" stroke="#1E2329" strokeWidth="5" strokeLinecap="round" /><path d="M-2 -1H4" stroke="#1E2329" strokeWidth="4" strokeLinecap="round" /></g>
        <g className="d-leg"><path d="M2 -20V-1" stroke="#1E2329" strokeWidth="5" strokeLinecap="round" /><path d="M2 -1H8" stroke="#1E2329" strokeWidth="4" strokeLinecap="round" /></g>
        <rect x="-7" y="-42" width="14" height="23" rx="4" fill="#E0E3E8" /><path d="M-7 -40H7V-24H-7Z" fill="#FDC101" opacity=".95" />
        <circle cx="0" cy="-48" r="5.5" fill="#E0E3E8" /><path d="M-6 -49Q0 -58 6 -49Z" fill="#FDC101" /><rect x="3" y="-50" width="6" height="2" rx="1" fill="#FDC101" />
        <g className="d-arm"><path d="M2 -38L12 -30" stroke="#E0E3E8" strokeWidth="4.5" strokeLinecap="round" /></g>
        <g className="d-carry"><rect x="6" y="-37" width="18" height="14" rx="1.5" fill="#FDC101" stroke="#1E2329" /><path d="M15 -37V-23" stroke="#1E2329" strokeWidth="2.5" /></g>
      </g>
      <g className="d-drop" opacity="0"><rect x="-9" y="-14" width="18" height="14" rx="1.5" fill="#FDC101" stroke="#1E2329" /><path d="M0 -14V0" stroke="#1E2329" strokeWidth="2.5" /></g>
    </svg>
  );
}
