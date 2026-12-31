/* The shape of content.ts, in my/ or in example/. */

export interface Site {
  url: string;
  title: string;
  name: string;
  description: string;
  email: string;
  city: string;
  repository: string;
  /* Token of Cloudflare Web Analytics, empty means no analytics. */
  cloudflareToken: string;
}

export interface About {
  lead: string;
  first: string;
  second: string;
}

export interface Availability {
  title: string;
  /* Read by screen readers instead of the chat. */
  text: string;
  /* Short talks for the chat, the visitor starts and you answer. Keep every message under about 24 letters. */
  talks: string[][];
}

export interface Badge {
  url: string;
  alt: string;
}

export type ProfileIcon = "linkedin" | "github" | "twitter";
export interface Profile {
  name: string;
  handle: string;
  url: string;
  icon: ProfileIcon;
}

export type TopicIcon = "talk" | "chart" | "sparkles" | "window";
export interface Topic {
  icon: TopicIcon;
  title: string;
  text: string;
}

/* Every project has a small live drawing, see src/components/scenes and src/scripts/scenes.js. */
export type Scene =
  "network" | "sleep" | "flow" | "shop" | "coins" | "route" | "split" | "lanes";
export interface Project {
  scene: Scene;
  size: "wide" | "half" | "third";
  name: string;
  url?: string;
  role: string;
  /* Used where the whole role does not fit beside the years. */
  shortRole?: string;
  years: string;
  text: string;
}
