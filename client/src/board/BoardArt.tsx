import { memo } from "react";
import {
  ART, COLORS, EDGES, HOME_COLUMN, LANE, PINWHEEL, SAFE_IDX, START_IDX, TRACK, HEART_ROT,
  armOf, cellCenter, cellRect, tokenPoint, yardRect,
} from "./geometry";
import { PawnArt } from "./Pawn";
import frameUrl from "../assets/board/frame.webp";
import paperUrl from "../assets/board/paper.webp";
import yardMustard from "../assets/board/yard-mustard.webp";
import yardPink from "../assets/board/yard-pink.webp";
import yardMaroon from "../assets/board/yard-maroon.webp";
import yardGreen from "../assets/board/yard-green.webp";

const YARD_IMG = [yardMustard, yardPink, yardMaroon, yardGreen];
const HEART = "M0 9C-7 3.6-9.4-.4-9.4-3.6-9.4-6.5-7.2-8.6-4.6-8.6-2.6-8.6-.9-7.5 0-5.8 .9-7.5 2.6-8.6 4.6-8.6 7.2-8.6 9.4-6.5 9.4-3.6 9.4-.4 7 3.6 0 9Z";
const box = (x: number, y: number) => {
  const { x: rx, y: ry, w, h } = cellRect(x, y);
  return `M${rx} ${ry}h${w}v${h}h${-w}z`;
};

// Pre-computed once; the art never changes while a game is running.
const TRACK_PATH = TRACK.map(([x, y]) => box(x, y)).join("");
const START_CELLS = START_IDX.map((i, s) => ({ s, d: box(TRACK[i][0], TRACK[i][1]) }));
const LANE_PATHS = HOME_COLUMN.map((cells) => cells.map(([x, y]) => box(x, y)).join(""));
const HEARTS = SAFE_IDX.map((i) => {
  const [x, y] = TRACK[i];
  const arm = armOf(x, y);
  const [cx, cy] = cellCenter(x, y);
  return { i, arm, cx, cy };
});
const C = (EDGES[6] + EDGES[9]) / 2; // centre of the pinwheel
const [L, T, R, B] = [EDGES[6], EDGES[6], EDGES[9], EDGES[9]];
const TRIANGLES = [
  `${L},${T} ${L},${B} ${C},${C}`, // mustard (left)
  `${L},${T} ${R},${T} ${C},${C}`, // pink (top)
  `${R},${T} ${R},${B} ${C},${C}`, // maroon (right)
  `${L},${B} ${R},${B} ${C},${C}`, // green (bottom)
];

function HomeQuadrant({ seat }: { seat: number }) {
  const { x, y, w, h } = yardRect(seat);
  return (
    <g className="homeQuadrant">
      <image href={YARD_IMG[seat]} x={x} y={y} width={w} height={h} preserveAspectRatio="none" />
      {[0, 1, 2, 3].map((i) => {
        const [cx, cy] = tokenPoint(seat, -1, i);
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={21.5} fill="#1a0509" fillOpacity={0.34} />
            <circle cx={cx} cy={cy} r={21.5} fill="none" stroke="#f6dfa4" strokeOpacity={0.75} strokeWidth={1.8} />
            <circle cx={cx} cy={cy} r={17.5} fill="none" stroke="#f6dfa4" strokeOpacity={0.3} strokeWidth={1} strokeDasharray="1.5 3.2" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
}

function MovementPath() {
  return (
    <g className="movementPath">
      <path d={TRACK_PATH} fill="none" stroke="#a37c52" strokeOpacity={0.8} strokeWidth={1.1} />
      {START_CELLS.map(({ s, d }) => <path key={s} d={d} fill={LANE[s]} fillOpacity={0.2} />)}
      {LANE_PATHS.map((d, s) => (
        <path key={s} d={d} fill={LANE[s]} stroke="#2b0a10" strokeOpacity={0.45} strokeWidth={1} />
      ))}
      {HEARTS.map(({ i, arm, cx, cy }) => (
        <path key={i} d={HEART} fill={LANE[arm]} transform={`translate(${cx} ${cy}) rotate(${HEART_ROT[arm]}) scale(.98)`} />
      ))}
    </g>
  );
}

function CenterFinish() {
  return (
    <g className="centerFinish">
      {TRIANGLES.map((pts, s) => (
        <polygon key={s} points={pts} fill={PINWHEEL[s]} stroke="#2b0a10" strokeOpacity={0.55} strokeWidth={0.9} strokeLinejoin="round" />
      ))}
    </g>
  );
}

/** Everything that never changes during play. Memoised so token animation never repaints it. */
const BoardArt = memo(function BoardArt() {
  return (
    <>
      <defs>
        <pattern id="paper" width={256} height={256} patternUnits="userSpaceOnUse">
          <image href={paperUrl} width={256} height={256} />
        </pattern>
        {COLORS.map((c, s) => (
          <g key={s} id={`pawn-${s}`}><PawnArt fill={c} /></g>
        ))}
      </defs>
      {/* paper reaches 2px under the frame so no seam can show */}
      <rect x={EDGES[0] - 3} y={EDGES[0] - 3} width={EDGES[15] - EDGES[0] + 6} height={EDGES[15] - EDGES[0] + 6} fill="url(#paper)" />
      <MovementPath />
      <CenterFinish />
      {[0, 1, 2, 3].map((s) => <HomeQuadrant key={s} seat={s} />)}
      <image href={frameUrl} x={0} y={0} width={ART} height={ART} />
    </>
  );
});

export default BoardArt;
