import type { RoomState } from "../types";
import PlayerCard from "./PlayerCard";
import type { TurnTimer } from "./PlayerCard";

type Props = {
  /** Seats shown left → right, aligned with the board corners they own. */
  seats: [number, number];
  room: RoomState;
  gid: string;
  timer: TurnTimer;
  position: "top" | "bottom";
};

/** One row of two player cards. Empty seats stay blank so the cards keep lining up with their yards. */
export default function PlayerRow({ seats, room, gid, timer, position }: Props) {
  const playing = room.status === "playing";
  return (
    <div className={"playerRow " + position}>
      {seats.map((seat) => {
        const p = room.players.find((x) => x.seat === seat);
        if (!p) return <div key={seat} className="pcardSlot" aria-hidden="true" />;
        return (
          <PlayerCard key={p.id} seat={seat} name={p.name} you={p.id === gid} connected={p.connected}
            active={playing && room.turn === seat} tokens={room.tokens[seat] ?? [-1, -1, -1, -1]}
            place={room.winners.indexOf(seat) + 1} dice={room.dice} timer={timer} />
        );
      })}
    </div>
  );
}
