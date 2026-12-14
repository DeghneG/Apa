// Page title written on the pad: ballpen heading, pencil underline, intro in the body font.
export default function PageHead({ title, intro, children }: { title: string; intro?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="mb-10 space-y-4 md:mb-14">
      <h1 className="text-5xl md:text-6xl"><span className="pencil">{title}</span></h1>
      {intro && <p className="measure text-lg text-ink md:text-xl">{intro}</p>}
      {children}
    </header>
  );
}
