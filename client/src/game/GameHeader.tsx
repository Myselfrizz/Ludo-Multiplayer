import { BackIcon, Crown, Rule, SettingsIcon } from "./icons";

type Props = { onBack: () => void; onSettings: () => void };

export default function GameHeader({ onBack, onSettings }: Props) {
  return (
    <header className="gsHeader">
      <button className="iconBtn" onClick={onBack} aria-label="Leave game"><BackIcon /></button>
      <div className="gsTitle">
        <Crown />
        <h1>Ludo</h1>
        <Rule />
      </div>
      <button className="iconBtn" onClick={onSettings} aria-label="Settings"><SettingsIcon /></button>
    </header>
  );
}
