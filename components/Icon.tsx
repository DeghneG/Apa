const P: Record<string, React.ReactNode> = {
  hand: <><path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11" /><path d="M11 10V4.5a1.5 1.5 0 0 1 3 0V10" /><path d="M14 10V6a1.5 1.5 0 0 1 3 0v8" /><path d="M8 13l-1.6-2.2a1.5 1.5 0 0 0-2.4 1.7L7 17.5a6 6 0 0 0 5 2.5h1.5a4.5 4.5 0 0 0 4.5-4.5V12" /></>,
  chat: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9.5h8M8 12.5h5" /></>,
  quiz: <><circle cx="12" cy="12" r="8.5" /><path d="M9.7 9.6a2.4 2.4 0 1 1 3.4 2.2c-.7.4-1.1.9-1.1 1.7" /><path d="M12 16.6v.1" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  steps: <><path d="M4 20h5v-5h5v-5h6" /><path d="M4 20V4" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  spark: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  motion: <path d="M3 12c3-6 6-6 9 0s6 6 9 0" />,
  dot: <circle cx="12" cy="12" r="4" />,
};
export type IconName = keyof typeof P;
export default function Icon({ name, size = 22, className = "" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={`shrink-0 ${className}`}>{P[name]}</svg>
  );
}
