import Card from "../ui/Card";
import { ArrowUpRight } from "lucide-react";
import { portfolio } from "@/config/portfolio";
import Heading from "../ui/Heading";
import Mark from "../ui/Mark";

export default function Hero() {
  const { name, hero } = portfolio;

  return (
    <Card id="top" label="Introduction">
      <header className="flex items-center justify-between">
        <div className="brand flex items-center">
          <Mark />
          {name}
        </div>
        <nav className="flex">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">
            Contact <ArrowUpRight />
          </a>
        </nav>
      </header>
      <div className="hero-grid">
        <Heading hero lines={hero.headline} />
        <div className="intro">
          <p className="font-semibold">{hero.label}</p>
          <p>{hero.introduction}</p>
        </div>
      </div>
    </Card>
  );
}
