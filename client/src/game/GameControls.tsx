import { useEffect, useState } from "react";
import Dice from "../Dice";
import { Flourish, UndoIcon, UsersIcon } from "./icons";

type Props = {
  dice: number | null;
  /** It is the local player's turn and the dice has not been rolled yet. */
  canRoll: boolean;
  finished: boolean;
  isHost: boolean;
  playerCount: number;
  onRoll: () => void;
  onRematch: () => void;
  onPlayers: () => void;
  /** Undo is not part of the server protocol yet: without a handler the button is disabled. */
  onUndo?: () => void;
};

export default function GameControls({ dice, canRoll, finished, isHost, playerCount, onRoll, onRematch, onPlayers, onUndo }: Props) {
  // "tapped" = the player pressed Roll and we're waiting for the server's result.
  const [tapped, setTapped] = useState(false);
  useEffect(() => { if (dice !== null) setTapped(false); }, [dice]);
  useEffect(() => {
    if (!tapped) return;
    const id = setTimeout(() => setTapped(false), 3000); // safety if the server never answers
    return () => clearTimeout(id);
  }, [tapped]);

  const rolling = tapped && dice === null;
  const enabled = finished ? isHost : canRoll && !rolling;
  const label = finished ? (isHost ? "Play again" : "Game over")
    : rolling ? "Rolling…"
    : dice !== null ? `Rolled ${dice}`
    : "Roll Dice";
  const press = () => {
    if (finished) return onRematch();
    setTapped(true);
    onRoll();
  };

  return (
    <div className="controls">
      <button className="sideBtn" onClick={onPlayers} aria-label={`Players (${playerCount})`}><UsersIcon /></button>
      <button className={"rollBtn" + (enabled && !finished ? " ready" : "")} disabled={!enabled} onClick={press}>
        <Flourish />
        <Dice value={dice} rolling={rolling} />
        <span className="rollLabel">{label}</span>
        <Flourish />
      </button>
      <button className="sideBtn" onClick={onUndo} disabled={!onUndo} aria-label="Undo"
        title={onUndo ? "Undo" : "Undo isn't available in online games"}><UndoIcon /></button>
    </div>
  );
}
