import { useEffect, useRef, useState } from "react";
import { play } from "./sounds";
import type { RoomState } from "./types";
import BoardArt from "./board/BoardArt";
import { ART, HOME, NAMES, tokenPoint, yardRect } from "./board/geometry";
import "./board/board.css";

const STEP_MS = 190; // time a token spends on each square while walking

type Props = { room: RoomState; mySeat: number | undefined; onMove: (t: number) => void };
type TokenView = { key: string; seat: number; i: number; p: number; x: number; y: number; k: number; moving: boolean };

export default function Board({ room, mySeat, onMove }: Props) {
  // "shown" lags behind the server state and walks tokens forward one square at a time,
  // so a token never teleports and always takes exactly the number of steps that was rolled.
  const [shown, setShown] = useState<number[][]>(room.tokens);
  useEffect(() => {
    const id = setInterval(() => {
      setShown((cur) => {
        const T = room.tokens;
        if (cur.length !== T.length) return T;
        let changed = false;
        const nx = cur.map((r, s) => r.map((p, i) => {
          const t = T[s][i];
          if (p === t) return p;
          changed = true;
          return t === -1 || p === -1 || t < p ? t : p + 1;
        }));
        return changed ? nx : cur;
      });
    }, STEP_MS);
    return () => clearInterval(id);
  }, [room.tokens]);

  // The token the player just tapped: other highlights disappear until the server answers.
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => setPicked(null), [room.tokens, room.dice]);
  const live = room.status === "playing" ? room.turn : -1; // seat whose home area glows

  // Sound effects: capture and token reaching home (played when the walking token arrives).
  const prev = useRef<number[][]>(room.tokens);
  useEffect(() => {
    const old = prev.current, now = room.tokens;
    prev.current = now;
    if (!old.length || old.length !== now.length) return;
    let captured = false, home = false, steps = 1;
    now.forEach((r, s) => r.forEach((p, i) => {
      const o = old[s][i];
      if (o >= 0 && p === -1) captured = true;
      else if (o >= 0 && p > o) steps = Math.max(steps, p - o);
      if (p === HOME && o !== HOME) home = true;
    }));
    const delay = steps * STEP_MS;
    if (captured) setTimeout(() => play("capture"), delay);
    if (home) setTimeout(() => play("home"), captured ? delay + 1000 : delay);
  }, [room.tokens]);

  // Footstep sound: once for every square a token walks forward.
  const prevShown = useRef(shown);
  useEffect(() => {
    const old = prevShown.current;
    prevShown.current = shown;
    if (old.length !== shown.length) return;
    if (shown.some((r, s) => r.some((p, i) => p > old[s][i]))) void play("step");
  }, [shown]);

  const settled = shown.length === room.tokens.length &&
    shown.every((r, s) => r.every((p, i) => p === room.tokens[s][i]));

  // Token views in a stable order (seat, token) so React never reorders the DOM mid-walk.
  const views: TokenView[] = [];
  const groups = new Map<string, TokenView[]>();
  for (const { seat } of room.players) {
    (shown[seat] ?? []).forEach((p, i) => {
      const [x, y] = tokenPoint(seat, p, i);
      const v: TokenView = { key: seat + "-" + i, seat, i, p, x, y, k: p === HOME ? 0.62 : 1, moving: p !== room.tokens[seat]?.[i] };
      views.push(v);
      if (p === HOME) return;
      const g = x.toFixed(1) + "," + y.toFixed(1);
      groups.set(g, [...(groups.get(g) ?? []), v]);
    });
  }
  // Spread tokens that share a square so none is hidden.
  groups.forEach((g) => {
    const n = g.length;
    if (n < 2) return;
    const cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), step = 27 / cols;
    g.forEach((v, idx) => {
      v.x += ((idx % cols) - (cols - 1) / 2) * step;
      v.y += (Math.floor(idx / cols) - (rows - 1) / 2) * step;
      v.k = Math.max(0.5, Math.min(0.8, step / 19));
    });
  });

  const rolled = room.status === "playing" && settled && room.dice !== null;
  const canTap = (v: TokenView) => rolled && v.seat === room.turn && room.legal.includes(v.i);
  const movable = views.filter(canTap);
  const showHints = picked === null; // after a tap only the chosen token keeps its ring

  return (
    <div className="boardFrame">
      <svg viewBox={`0 0 ${ART} ${ART}`} className="board" role="group" aria-label="Ludo board">
        <BoardArt />

        {[0, 1, 2, 3].map((s) => {
          const { x, y, w, h } = yardRect(s);
          return (
            <g key={s} className={"yardLive" + (live === s ? " on" : "")}>
              <rect x={x} y={y} width={w} height={h} fill="#fff3d0" className="breatheFill" />
              <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} fill="none" stroke="#f3d98a" strokeWidth={9} className="breatheHalo" />
              <rect x={x + 2} y={y + 2} width={w - 4} height={h - 4} fill="none" stroke="#f6dc94" strokeWidth={2.6} className="breatheLine" />
            </g>
          );
        })}

        {views.map((v) => (
          <g key={v.key} className={"tok" + (picked === v.i && v.seat === room.turn ? " picked" : "")}
            style={{ transform: `translate(${v.x}px, ${v.y}px)` }}>
            <g transform={`scale(${v.k})`}>
              <ellipse className="tokShadow" cx={0} cy={12.6} rx={10.5} ry={3.1} />
              <g className="tokBody">
                <g key={v.p} className={v.moving ? "hop" : ""}>
                  <use href={`#pawn-${v.seat}`} />
                </g>
              </g>
            </g>
          </g>
        ))}

        {movable.map((v) => {
          const mine = v.seat === mySeat && picked === null;
          const chosen = picked === v.i && v.seat === room.turn;
          if (!showHints && !chosen) return null;
          const ring = (
            <>
              <circle r={22} fill="#ffe9a6" opacity={0.2} />
              <g className={chosen ? "tokRing chosen" : "tokRing"}>
                <circle r={20} fill="none" stroke="#3a0b17" strokeOpacity={0.7} strokeWidth={6} />
                <circle r={20} fill="none" stroke="#ffe9a6" strokeWidth={3.2} />
              </g>
            </>
          );
          return mine ? (
            <g key={"h" + v.key} transform={`translate(${v.x} ${v.y})`} className="hit" role="button" tabIndex={0}
              aria-label={`Move ${NAMES[v.seat]} token ${v.i + 1}`}
              onClick={() => { setPicked(v.i); onMove(v.i); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPicked(v.i); onMove(v.i); } }}>
              {ring}
              <circle r={24} fill="transparent" />
            </g>
          ) : (
            <g key={"h" + v.key} transform={`translate(${v.x} ${v.y})`} pointerEvents="none">{ring}</g>
          );
        })}
      </svg>
    </div>
  );
}
