import type { ReactNode } from "react";

// Small inline icon set (stroke icons, 24×24). Kept local so the game needs no icon dependency.
function Icon({ children, size = 22 }: { children: ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.1}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

export const BackIcon = () => <Icon><path d="M19 12H5M11 5l-7 7 7 7" /></Icon>;
export const UndoIcon = () => <Icon size={24}><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></Icon>;
export const UsersIcon = () => (
  <Icon size={25}>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </Icon>
);
export const SettingsIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </Icon>
);
export const SoundIcon = ({ on }: { on: boolean }) => (
  <Icon>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    {on ? <><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14" /></>
      : <><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" /></>}
  </Icon>
);

/** Small gold crown above the title. */
export const Crown = () => (
  <svg className="crown" width="28" height="18" viewBox="0 0 28 18" aria-hidden="true">
    <defs>
      <linearGradient id="crownGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6dd9a" /><stop offset="1" stopColor="#b98a35" /></linearGradient>
    </defs>
    <path d="M3 15 1.5 5.2 8 9.4 14 1.5l6 7.9 6.5-4.2L25 15Z" fill="url(#crownGold)" stroke="#7d5a1f" strokeWidth=".8" strokeLinejoin="round" />
    <rect x="3" y="15.2" width="22" height="2" rx=".8" fill="#d9b25f" stroke="#7d5a1f" strokeWidth=".6" />
    <circle cx="14" cy="1.8" r="1.5" fill="#f6dd9a" /><circle cx="1.6" cy="5" r="1.3" fill="#f6dd9a" /><circle cx="26.4" cy="5" r="1.3" fill="#f6dd9a" />
  </svg>
);

/** The thin ornamental rule with a small diamond cluster used under the title and above the controls. */
export const Rule = () => (
  <svg className="rule" viewBox="0 0 120 10" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <path d="M0 5H46M74 5H120" stroke="currentColor" strokeWidth=".8" opacity=".7" />
    <path d="M60 1 64 5 60 9 56 5Z" fill="currentColor" />
    <path d="M50 5 52.5 2.5 55 5 52.5 7.5ZM65 5 67.5 2.5 70 5 67.5 7.5Z" fill="currentColor" opacity=".8" />
  </svg>
);

/** Small four-pointed flourish on either side of the Roll Dice label. */
export const Flourish = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="flourish">
    <path d="M10 1c.6 4.4 1.6 7.4 9 9-7.400 1.600-8.400 4.600-9 9-.6-4.400-1.600-7.400-9-9 7.400-1.600 8.400-4.600 9-9Z" fill="currentColor" />
    <circle cx="10" cy="10" r="1.6" fill="#f8edd4" />
  </svg>
);
