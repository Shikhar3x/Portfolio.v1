export interface Project {
  name: string;
  description: string;
  category: string;
  image?: { src: string; alt: string };
  url?: string;
  study?: "orbit" | "fold" | "grid";
}

interface Portfolio {
  name: string;
  title: string;
  description: string;
  hero: {
    headline: [string, string, string];
    label: string;
    introduction: string;
  };
  biography: string;
  hobbies: {
    heading: string;
    items: string[];
  };
  skills: string[];
  projectsHeading: [string, string];
  projectsNote?: string;
  projects: Project[];
  email: string;
  socials: Record<string, string>;
}

export const portfolio: Portfolio = {
  name: "Shikharx",
  title: "Creative Developer",
  description:
    "Explore my interactive SVG projects, from rotating ellipses to waves of dots. Get to know the person behind the patterns and find my social profiles.",
  hero: {
    headline: ["Fuck", "Homo", "Sapiens !"],
    label: "Nemophilist",
    introduction: "I like Nature, Tech and Universe.",
  },
  biography:
    "“Nature created intelligence, intelligence created technology, and perhaps technology is the universe’s way of understanding itself.”",
  hobbies: {
    heading: "Hobbies - Things I Like",
    items: ["My Dog", "Games", "Music", "Tech", "Chess", "Poha", "AI"],
  },
  skills: [],
  projectsHeading: ["My Fun", "Projects."],
  projectsNote: "CRAzY ShiT...",
  projects: [
    {
      name: "X",
      category: "AI",
      description: "A family of ellipses turns around a shared axis.",
      study: "orbit",
    },
    {
      name: "XX",
      category: "AI+",
      description: "Parallel lines bend into a concertina of shifting peaks.",
      study: "fold",
    },
    {
      name: "XXX",
      category: "AI++",
      description:
        "A wave travels through a field of dots, changing their scale.",
      study: "grid",
    },
  ],
  email: "",
  // Platform homepages are temporary until the remaining profile URLs are available.
  socials: {
    Instagram: "https://www.instagram.com/shikhar3x",
    X: "https://x.com/shikhar3x",
    GitHub: "https://github.com/shikhar3x",
    Discord: "https://discord.com/",
    Mastodon: "https://joinmastodon.org/",
    Bluesky: "https://bsky.app/",
  },
};
