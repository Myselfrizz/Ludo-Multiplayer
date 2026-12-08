import { useCallback, useEffect, useRef, useState } from "react";
import { play } from "../sounds";
import Board from "../Board";
import { COLORS, NAMES } from "../board/geometry";
import type { RoomState } from "../types";
import GameBackground from "./GameBackground";
import GameControls from "./GameControls";
import GameHeader from "./GameHeader";
import PlayerRow from "./PlayerRow";
import type { TurnTimer } from "./PlayerCard";
import Sheet from "./Sheet";
import { Rule, SoundIcon } from "./icons";
import "./game.css";

type Props = {
  room: RoomState;
  /** The local guest id (to find "me" in room.players). */
  gid: string;
  timer: TurnTimer;
  /** Latest error message from the server, if any. */
  err: string;
  muted: boolean;
  onRoll: () => void;
  onMove: (token: number) => void;
  onLeave: () => void;
  onRematch: () => void;
  onToggleMute: () => void;
};

// Seats read left → right, matching the board corners: mustard / pink on top, green / maroon below.
const TOP: [number, number] = [0, 1];
const BOTTOM: [number, number] = [3, 2];

/** If every legal move is really the same move (one token out, or several tokens on one square), return it. */
function soleMove(room: RoomState, seat: number): number | null {
  const mine = room.tokens[seat] ?? [];
  const byPos = new Map<number, number>();
  for (const i of room.legal) if (!byPos.has(mine[i])) byPos.set(mine[i], i);
  return byPos.size === 1 ? [...byPos.values()][0] : null;
}

type Panel = null | "players" | "settings" | "leave";

export default function GameScreen({ room, gid, timer, err, muted, onRoll, onMove, onLeave, onRematch, onToggleMute }: Props) {
  const [panel, setPanel] = useState<Panel>(null);
  const [resultsSeen, setResultsSeen] = useState(false);
  const close = useCallback(() => setPanel(null), []);
  const closeResults = useCallback(() => setResultsSeen(true), []);

  const me = room.players.find((p) => p.id === gid);
  const mySeat = me?.seat;

  // Dice sound: the roller hears it the instant they tap (no waiting for the server); everyone else when the result arrives.
  const prevDice = useRef(room.dice);
  const rolledByMe = useRef(false);
  const roll = () => {
    rolledByMe.current = true;
    setTimeout(() => { rolledByMe.current = false; }, 3000);
    void play("roll");
    onRoll();
  };
  useEffect(() => {
    if (room.dice !== null && prevDice.current === null) {
      if (rolledByMe.current) rolledByMe.current = false;
      else void play("roll");
    }
    prevDice.current = room.dice;
  }, [room.dice]);

  // Auto-move: when there is no real choice, play the only move after the die has landed.
  const [autoMove, setAutoMove] = useState(() => localStorage.getItem("ludo_auto") !== "0");
  const toggleAuto = () => setAutoMove((v) => { localStorage.setItem("ludo_auto", v ? "0" : "1"); return !v; });
  const onMoveRef = useRef(onMove);
  useEffect(() => { onMoveRef.current = onMove; });
  const autoTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    if (!autoMove || room.status !== "playing" || mySeat === undefined || room.turn !== mySeat || room.dice === null) return;
    const token = soleMove(room, mySeat);
    if (token === null) return;
    autoTimer.current = setTimeout(() => onMoveRef.current(token), 1100);
    return () => clearTimeout(autoTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoMove, room.status, room.turn, room.dice, room.tokens, room.legal, mySeat]);
  const move = (t: number) => { clearTimeout(autoTimer.current); onMove(t); };

  const isHost = room.hostId === gid;
  const finished = room.status === "finished";
  const myTurn = room.status === "playing" && mySeat === room.turn;
  const sole = myTurn && room.dice !== null && mySeat !== undefined ? soleMove(room, mySeat) : null;
  const nameOf = (s: number) => room.players.find((p) => p.seat === s)?.name ?? NAMES[s];

  const hint = finished ? "Game over"
    : myTurn
      ? room.dice === null ? "Your turn — roll the dice" : room.legal.length ? (sole !== null && autoMove ? "Only one move — playing it" : "Tap a glowing token") : "No moves available"
      : `${nameOf(room.turn)}'s turn`;

  // Leaving a game in progress can't be undone (the server won't let you rejoin), so ask first.
  const askLeave = () => (finished ? onLeave() : setPanel("leave"));

  return (
    <div className="gs">
      <GameBackground />
      <GameHeader onBack={askLeave} onSettings={() => setPanel("settings")} />

      <main className="gsStage">
        <PlayerRow position="top" seats={TOP} room={room} gid={gid} timer={timer} />
        <Board room={room} mySeat={mySeat} onMove={move} />
        <PlayerRow position="bottom" seats={BOTTOM} room={room} gid={gid} timer={timer} />
      </main>

      <p className={"hint" + (err ? " err" : "")} role="status" aria-live="polite">
        <Rule /><span>{err || hint}</span><Rule />
      </p>

      <GameControls dice={room.dice} canRoll={myTurn && room.dice === null} finished={finished} isHost={isHost}
        playerCount={room.players.length} onRoll={roll} onRematch={onRematch} onPlayers={() => setPanel("players")} />

      <Sheet open={panel === "players"} title="Players" onClose={close}>
        <button className="roomCode" onClick={() => navigator.clipboard?.writeText(room.code)} title="Copy room code">
          <span>Room</span><b>{room.code}</b>
        </button>
        <ul className="plist">
          {room.players.map((p) => (
            <li key={p.id} className={room.status === "playing" && p.seat === room.turn ? "turn" : ""}>
              <span className="dot" style={{ background: COLORS[p.seat] }} />
              <span className="pn">{p.name}{p.id === gid ? " (You)" : ""}{p.id === room.hostId ? " ★" : ""}</span>
              {!p.connected && <em>offline</em>}
            </li>
          ))}
        </ul>
        <button className="btn" data-autofocus onClick={close}>Close</button>
      </Sheet>

      <Sheet open={panel === "settings"} title="Settings" onClose={close}>
        <button className="toggleRow" onClick={onToggleMute} aria-pressed={!muted}>
          <SoundIcon on={!muted} /><span>Sound effects</span><b>{muted ? "Off" : "On"}</b>
        </button>
        <button className="toggleRow" onClick={toggleAuto} aria-pressed={autoMove}>
          <span>Auto-move when there is only one choice</span><b>{autoMove ? "On" : "Off"}</b>
        </button>
        <div className="sheetActions">
          <button className="btn ghost danger" onClick={() => setPanel("leave")}>Leave game</button>
          <button className="btn" data-autofocus onClick={close}>Done</button>
        </div>
      </Sheet>

      <Sheet open={panel === "leave"} title="Leave this game?" onClose={close}>
        <p className="sheetText">Once you leave a game in progress you can't rejoin it.</p>
        <div className="sheetActions">
          <button className="btn ghost danger" onClick={onLeave}>Leave game</button>
          <button className="btn" data-autofocus onClick={close}>Keep playing</button>
        </div>
      </Sheet>

      <Sheet open={finished && !resultsSeen} title="Game over" onClose={closeResults}>
        <ol className="plist ranked">
          {room.winners.map((s, i) => (
            <li key={s}><b className="place">{i + 1}</b><span className="dot" style={{ background: COLORS[s] }} /><span className="pn">{nameOf(s)}</span></li>
          ))}
        </ol>
        <div className="sheetActions">
          <button className="btn ghost" onClick={closeResults}>View board</button>
          {isHost
            ? <button className="btn" data-autofocus onClick={onRematch}>Play again</button>
            : <button className="btn" data-autofocus onClick={onLeave}>Leave</button>}
        </div>
      </Sheet>
    </div>
  );
}
