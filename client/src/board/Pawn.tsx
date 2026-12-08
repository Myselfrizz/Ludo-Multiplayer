const OUTLINE = "#2a0a10";

/** The pawn drawn around (0,0): about 22 wide × 29 tall. Used by board tokens and player cards. */
export function PawnArt({ fill, outline = OUTLINE }: { fill: string; outline?: string }) {
  return (
    <>
      <path d="M-3.4 -2C-3.4 2 -9.6 5.2 -10.6 11Q0 15 10.6 11C9.6 5.2 3.4 2 3.4 -2Z"
        fill={fill} stroke={outline} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M3.2 -1.5C3.6 3 9 5.6 10 10.6Q7 12 3 12.6C6 8 4.5 3 2 -1Z" fill="#000" opacity={0.2} />
      <ellipse cx={0} cy={-1.8} rx={6.4} ry={2.1} fill={fill} stroke={outline} strokeWidth={1.4} />
      <circle cx={0} cy={-8.8} r={6.3} fill={fill} stroke={outline} strokeWidth={1.6} />
      <ellipse cx={-2.2} cy={-10.8} rx={2.4} ry={1.6} fill="#fff" opacity={0.5} />
      <path d="M-7.6 8.6Q0 11.6 7.6 8.6" fill="none" stroke="#fff" strokeOpacity={0.28} strokeWidth={1.1} strokeLinecap="round" />
    </>
  );
}

/** Standalone pawn for the compact player cards. state: yard (dim), track, home (gold-ringed). */
export function PawnIcon({ color, state = "track" }: { color: string; state?: "yard" | "track" | "home" }) {
  return (
    <svg className={"pawnIcon " + state} viewBox="-13 -17 26 33" aria-hidden="true">
      {state === "home" && <ellipse cx={0} cy={13} rx={12} ry={3.2} fill="none" stroke="#f0d58f" strokeWidth={1.6} />}
      <PawnArt fill={color} outline={state === "home" ? "#f0d58f" : OUTLINE} />
    </svg>
  );
}
