import type { ReactNode } from 'react';
import type { ArtKind, Dish } from '../types';

// Tepadan ko'rinishdagi taom chizmalari (tashqi rasmlarsiz ishlaydi)
const scatter = (n: number, seed: number, r: number) => {
  let s = seed;
  const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  return Array.from({ length: n }, () => {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
    return { x: 60 + Math.cos(a) * d, y: 45 + Math.sin(a) * d, rot: rnd() * 180 };
  });
};
const bits = (n: number, seed: number, r: number, w: number, h: number, fill: string) =>
  scatter(n, seed, r).map((p, i) => (
    <rect key={fill + i} x={p.x - w / 2} y={p.y - h / 2} width={w} height={h} rx={Math.min(w, h) / 2} fill={fill} transform={`rotate(${p.rot} ${p.x} ${p.y})`} />
  ));
const plate = <><circle cx="60" cy="48" r="38" fill="#000" opacity=".08" /><circle cx="60" cy="45" r="38" fill="#fff" /><circle cx="60" cy="45" r="31" fill="none" stroke="#e8ecea" strokeWidth="1.5" /></>;
const bowl = (fill: string) => <><circle cx="60" cy="48" r="37" fill="#000" opacity=".08" /><circle cx="60" cy="45" r="37" fill="#fff" /><circle cx="60" cy="45" r="34" fill="none" stroke="#1f4e79" strokeWidth="2" strokeDasharray="4 3" /><circle cx="60" cy="45" r="29" fill={fill} /></>;

const art: Record<ArtKind, [string, ReactNode]> = {
  plov: ['#fdf0d5', <>{plate}<circle cx="60" cy="45" r="27" fill="#eab04a" />{bits(70, 3, 25, 4.5, 2, '#f7d27c')}{bits(14, 7, 20, 11, 2.6, '#e8761f')}{bits(6, 11, 14, 9, 8, '#7a3d20')}{bits(8, 13, 20, 3.5, 3.5, '#4a2233')}</>],
  noodle: ['#fbe9df', <>{bowl('#b9502a')}{scatter(26, 5, 20).map((p, i) => <path key={i} d={`M${p.x - 9} ${p.y}q4.5 -7 9 0t9 0`} fill="none" stroke="#f4d99a" strokeWidth="2" strokeLinecap="round" transform={`rotate(${p.rot} ${p.x} ${p.y})`} />)}{bits(7, 9, 18, 7, 6, '#70341c')}{bits(9, 4, 20, 7, 2.5, '#3f8f4f')}</>],
  dumpling: ['#eef1ea', <>{plate}{[[60, 30], [44, 41], [76, 41], [49, 59], [71, 59]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="10" fill="#f6e7c6" stroke="#d9bd85" /><path d={`M${x - 5} ${y - 3}q5 5 10 0M${x} ${y - 6}v7`} fill="none" stroke="#c9a768" strokeWidth="1.3" /></g>)}{bits(12, 6, 24, 3, 1.5, '#3f8f4f')}</>],
  samsa: ['#fcefdc', <>{plate}{[[47, 40, -20], [72, 39, 25], [60, 58, 180]].map(([x, y, r], i) => <g key={i} transform={`rotate(${r} ${x} ${y})`}><path d={`M${x} ${y - 15}Q${x + 17} ${y + 12} ${x + 13} ${y + 11}Q${x} ${y + 15} ${x - 13} ${y + 11}Q${x - 17} ${y + 12} ${x} ${y - 15}z`} fill="#d8913c" stroke="#a8641f" strokeWidth="1.2" /><path d={`M${x} ${y - 10}Q${x + 2} ${y + 1} ${x + 9} ${y + 8}`} fill="none" stroke="#f0bd6a" strokeWidth="2" strokeLinecap="round" />{[[-5, 3], [-1, -3], [-2, 8], [3, 6], [-7, 8]].map(([dx, dy]) => <circle key={`${dx}${dy}`} cx={x + dx} cy={y + dy} r=".9" fill="#4a2a10" />)}</g>)}</>],
  skewer: ['#f6e6e0', <>{plate}{[-13, 0, 13].map((o, i) => <g key={i} transform={`rotate(-35 60 45) translate(${o} 0)`}><line x1="60" y1="6" x2="60" y2="84" stroke="#9aa3a0" strokeWidth="1.8" strokeLinecap="round" />{[22, 33, 44, 55].map((y) => <g key={y}><rect x="55" y={y} width="10" height="9.5" rx="3.5" fill="#8a3f22" /><rect x="56.5" y={y + 3} width="7" height="1.8" rx=".9" fill="#4f2010" /></g>)}</g>)}{scatter(4, 21, 24).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="5" fill="none" stroke="#c58bb4" strokeWidth="1.5" />)}</>],
  soup: ['#fdf1d8', <>{bowl('#e3a23b')}{bits(6, 8, 19, 11, 9, '#f6d488')}{bits(5, 15, 18, 9, 8, '#8a4a2a')}{bits(8, 2, 20, 8, 3, '#e8701f')}{bits(20, 19, 24, 3.5, 1.6, '#2f7d46')}</>],
  salad: ['#e6f4ea', <>{bowl('#eef6e4')}{bits(16, 12, 20, 14, 9, '#6fb05a')}{bits(10, 33, 21, 9, 8, '#dc3b34')}{bits(7, 25, 19, 12, 2.5, '#b978a8')}{bits(7, 41, 18, 6, 6, '#f5f1dc')}{bits(5, 17, 20, 5, 5, '#2c3a22')}</>],
  bread: ['#f8ecd9', <><circle cx="60" cy="48" r="36" fill="#000" opacity=".08" /><circle cx="60" cy="45" r="36" fill="#dc9b48" /><circle cx="60" cy="45" r="22" fill="#e9b566" /><circle cx="60" cy="45" r="15" fill="#d28a35" />{bits(26, 23, 13, 2, 2, '#f7dca6')}{bits(22, 29, 31, 3, 1.5, '#4a2f16')}</>],
  tea: ['#e8f1ee', <><circle cx="52" cy="48" r="28" fill="#000" opacity=".08" /><path d="M76 40q18-4 20-16l5 3q-3 20-23 27z" fill="#1f4e79" /><path d="M27 35q-17 3-10 18 5 8 14 5" fill="none" stroke="#1f4e79" strokeWidth="5" /><circle cx="52" cy="45" r="28" fill="#1f4e79" />{[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="52" cy="28" rx="4" ry="7" fill="#fff" transform={`rotate(${a} 52 45)`} />)}<circle cx="52" cy="45" r="8" fill="#fff" /><circle cx="52" cy="45" r="4" fill="#1f4e79" /><circle cx="94" cy="66" r="12" fill="#fff" stroke="#1f4e79" strokeWidth="2" /><circle cx="94" cy="66" r="7" fill="#c9a640" /></>],
  drink: ['#e4f1f6', <><circle cx="60" cy="48" r="32" fill="#000" opacity=".08" /><circle cx="60" cy="45" r="32" fill="#fff" /><circle cx="60" cy="45" r="26" fill="#b4432f" />{bits(5, 31, 17, 11, 11, '#ffffff55')}<circle cx="78" cy="24" r="12" fill="#f4d03f" stroke="#fff" strokeWidth="2.5" /><path d="M78 14v20M68 24h20M71 17l14 14M85 17L71 31" stroke="#fff" strokeWidth="1" /><line x1="52" y1="52" x2="22" y2="14" stroke="#059669" strokeWidth="5" strokeLinecap="round" /></>],
  cake: ['#fbeee4', <>{plate}<path d="M38 56L80 24q10 14 6 33z" fill="#d99a4e" /><path d="M38 56l48 1v8l-48-1z" fill="#b97a32" /><path d="M38 59l48 1M38 62l48 1" stroke="#f6e0b4" strokeWidth="1.4" />{bits(16, 37, 8, 3, 3, '#a96a28').map((e, i) => <g key={i} transform="translate(11 0)">{e}</g>)}</>],
  baklava: ['#f7eedb', <>{plate}{[[46, 35], [72, 41], [54, 59]].map(([x, y], i) => <g key={i}><path d={`M${x} ${y - 12}L${x + 16} ${y}L${x} ${y + 12}L${x - 16} ${y}z`} fill="#d59a3a" stroke="#a9701c" /><path d={`M${x - 8} ${y - 6}l16 12M${x + 8} ${y - 6}l-16 12`} stroke="#eec474" /><circle cx={x} cy={y} r="3.5" fill="#6d8b3a" /></g>)}</>],
  plate: ['#eef1f0', <>{plate}<path d="M48 30v30M44 30v10q4 5 8 0V30M74 60V30q-8 4-6 19h6" fill="none" stroke="#9aa3a0" strokeWidth="2.5" strokeLinecap="round" /></>],
};

export const ART_KINDS = Object.keys(art) as ArtKind[];

export default function DishImage({ dish, className = '' }: { dish?: Partial<Dish>; className?: string }) {
  if (dish?.image) return <img src={dish.image} alt={dish.name ?? ''} className={`object-cover ${className}`} />;
  const [bg, shape] = art[dish?.art ?? 'plate'];
  return (
    <svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" className={className} style={{ background: bg }} role="img" aria-label={dish?.name ?? ''}>
      {shape}
    </svg>
  );
}
