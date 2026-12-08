import { memo } from "react";
import type { CSSProperties } from "react";
import { COLORS, HOME } from "../board/geometry";
import { PawnIcon } from "../board/Pawn";
import FloralEmblem from "./FloralEmblem";

export type TurnTimer = { ms: number; at: number };
const TURN_MS = 30000; // matches the server's turn timer
const ORDINAL = ["1st", "2nd", "3rd", "4th"];

type Props = {
  seat: number;
  name: string;
  you: boolean;
  active: boolean;
  connected: boolean;
  tokens: number[];
  /** 1-based finishing place, or 0 while still playing. */
  place: number;
  dice: number | null;
  timer: TurnTimer;
};

/** Compact player indicator: emblem, name, four pawn markers and a small status. */
const PlayerCard = memo(function PlayerCard({ seat, name, you, active, connected, tokens, place, dice, timer }: Props) {
  const status = place ? ORDINAL[place - 1] + " place"
    : !connected ? "Offline"
    : active ? (you ? "Your turn" : dice === null ? "Rolling" : "Moving")
    : null;
  const tone = place ? "won" : !connected ? "off" : active ? (you ? "you" : "live") : "";
  return (
    <div className={"pcard" + (active ? " active" : "") + (!connected ? " offline" : "")} style={{ "--seat": COLORS[seat] } as CSSProperties}
      aria-current={active ? "true" : undefined}>
      <FloralEmblem seat={seat} />
      <div className="pcardText">
        <div className="pcardName" title={name}>{name}{you && <span className="you"> (You)</span>}</div>
        <div className="pcardMeta">
          <span className="pawns" aria-label={`${tokens.filter((p) => p === HOME).length} of 4 tokens home`}>
            {tokens.map((p, i) => <PawnIcon key={i} color={COLORS[seat]} state={p === HOME ? "home" : p === -1 ? "yard" : "track"} />)}
          </span>
          {status && <span className={"status " + tone}>{tone === "you" || tone === "live" ? <i className="liveDot" /> : null}{status}</span>}
        </div>
      </div>
      {active && timer.ms > 0 && (
        <span key={timer.at} className="turnBar" aria-hidden="true"
          style={{ "--from": Math.min(timer.ms, TURN_MS) / TURN_MS, animationDuration: timer.ms + "ms" } as CSSProperties} />
      )}
    </div>
  );
});
export default PlayerCard;
