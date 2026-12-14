import HomeHero from "@/components/HomeHero";
import { ProgressSheet, Habits } from "@/components/HomeSections";

export default function Home() {
  return (
    <div className="pt-2 md:pt-6">
      <HomeHero />
      <ProgressSheet />
      <Habits />
    </div>
  );
}
