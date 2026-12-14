import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Work from "@/components/sections/Work";
import Contact from "@/components/sections/Contact";
import Motion from "@/components/motion/Motion";
import { profileSchema } from "@/lib/site";

export default function Page() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(profileSchema()).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <About />
      <Work />
      <Contact />
      <Motion />
    </main>
  );
}
