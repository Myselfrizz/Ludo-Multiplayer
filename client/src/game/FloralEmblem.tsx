import { COLORS, shade } from "../board/geometry";

/** Round floral avatar: a gold ring around an eight-petal blossom in the player's colour. */
export default function FloralEmblem({ seat, size = 34 }: { seat: number; size?: number }) {
  const c = COLORS[seat];
  const petals = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <svg className="emblem" width={size} height={size} viewBox="-20 -20 40 40" aria-hidden="true">
      <defs>
        <radialGradient id={`emBg${seat}`} cx="50%" cy="40%" r="70%">
          <stop offset="0" stopColor={shade(c, -0.55)} /><stop offset="1" stopColor="#1d060c" />
        </radialGradient>
        <linearGradient id="emRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2d88f" /><stop offset=".5" stopColor="#b98a35" /><stop offset="1" stopColor="#e8c875" />
        </linearGradient>
      </defs>
      <circle r={19} fill={`url(#emBg${seat})`} stroke="url(#emRing)" strokeWidth={2.2} />
      <g>
        {petals.map((a) => (
          <ellipse key={a} cx={0} cy={-8} rx={3.5} ry={6.6} fill={c} stroke={shade(c, -0.45)} strokeWidth={0.5}
            transform={`rotate(${a})`} />
        ))}
        {petals.map((a) => (
          <ellipse key={"i" + a} cx={0} cy={-5.6} rx={1.5} ry={3.6} fill={shade(c, 0.4)} opacity={0.75}
            transform={`rotate(${a})`} />
        ))}
        <circle r={3.2} fill="#f3d98a" stroke="#9b6a1c" strokeWidth={0.7} />
        <circle r={1.2} fill="#fff6d6" />
      </g>
    </svg>
  );
}
