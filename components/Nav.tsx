"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "./AppProvider";
import Icon, { type IconName } from "./Icon";

const links: [string, string, IconName][] = [
  ["/signs", "Signs", "hand"], ["/scenarios", "Scenarios", "chat"], ["/quiz", "Quiz", "quiz"], ["/etiquette", "Etiquette", "heart"], ["/progress", "Progress", "steps"],
];

// Each tab is a sticky note: its own pastel colour and a slight tilt. The current page's note sits straight, lifted and taped.
const NOTES = [["#ffe680", "-2deg"], ["#ffc9d4", "1.5deg"], ["#bfeedd", "-1deg"], ["#c8dcff", "2deg"], ["#ffd7b0", "-1.5deg"]] as const;

export default function Nav() {
  const path = usePathname();
  const { reduce, update } = useApp();
  return (
    <header className="top-bar relative z-40">
      <div className="flex max-w-[100rem] flex-wrap items-center gap-x-3 gap-y-1 pb-2 pt-4 pl-[2.2rem] pr-4 md:pl-[6.5rem] md:pr-6">
        <Link href="/" className="display mr-auto flex min-h-14 items-center whitespace-nowrap text-2xl text-brand sm:text-3xl">
          Apa
        </Link>
        <nav aria-label="Main" className="fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-40 grid grid-cols-5 gap-1 rounded-[1.3rem] border-2 border-brand bg-paper p-1.5 shadow-[0_10px_28px_-8px_rgb(12_22_96/.45)] md:static md:flex md:gap-3 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none">
          {links.map(([href, label, icon], k) => {
            const on = path.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={on ? "page" : undefined}
                style={{ "--note": NOTES[k][0], "--tilt": NOTES[k][1] } as React.CSSProperties}
                className="note-link flex min-h-14 flex-col items-center justify-center gap-0.5 text-[.72rem] font-bold text-brand-dark md:min-h-14 md:flex-row md:gap-2 md:px-4 md:text-lg">
                <Icon name={icon} size={22} />{label}
              </Link>
            );
          })}
        </nav>
        <button className="btn !px-0" style={{ width: "var(--btn-icon, 56px)" }} aria-pressed={reduce} title={`Reduce motion: ${reduce ? "on" : "off"}`}
          onClick={() => update((p) => ({ ...p, reduceMotion: !reduce }))}>
          <Icon name="motion" size={24} />
          <span className="sr-only">Reduce motion: {reduce ? "On" : "Off"}</span>
        </button>
      </div>
    </header>
  );
}
