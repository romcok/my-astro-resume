/* An example. Copy this folder to my/ and change it there, the page then uses my/ and Git leaves it alone. */
import type {
  About,
  Availability,
  Badge,
  Profile,
  Project,
  Site,
  Topic,
} from "../src/types";

export const site: Site = {
  url: "https://example.com",
  title: "Here is John",
  name: "John Doe",
  description: "John Doe. Gardener of web applications.",
  email: "john@example.com",
  city: "Springfield",
  repository: "https://github.com/romcok/my-astro-resume",
  cloudflareToken: "",
};

export const greetings = [
  "Welcome 🥳",
  "Hey there ✌️",
  "Hello world 🙏",
  "Greetings 👋",
];

/* The line under the heading folds back to the words all sentences share. */
export const lines = [
  "I am building a treehouse.",
  "I am building a paper plane.",
  "I am building something new.",
];

/* \u00ad marks where a long word may split when the text has an even right edge. */
export const about: About = {
  lead: "This is John. He is not real, but his page is.",
  first:
    "Say here in two or three sentences what you do and how you can help the person who is reading.",
  second:
    "Then tell them a little more. What do you enjoy, how long have you been doing it and what do you care about when you work? Short sentences are easier to read, and one honest detail says more than a list of technologies.",
};

/* Set to null when you are not available. */
export const availability: Availability | null = {
  title: "Available for work",
  text: "Say what people can ask you about. Keep it short.",
  /* Short talks for the chat. The visitor starts, you answer, and so on. */
  talks: [
    [
      "Can you build a boat?",
      "What is it for?",
      "Crossing a puddle.",
      "Boots will do.",
    ],
    ["My plant looks sad.", "Did you water it?", "It is plastic.", "I see."],
    ["Is it ready?", "Almost.", "You said that before.", "It was true."],
  ],
};

export const badge: Badge = {
  url: "https://example.com/badge",
  alt: "Example badge",
};

export const profiles: Profile[] = [
  {
    name: "LinkedIn",
    handle: "/in/example",
    url: "https://www.linkedin.com",
    icon: "linkedin",
  },
  {
    name: "GitHub",
    handle: "github.com/example",
    url: "https://github.com",
    icon: "github",
  },
  {
    name: "Twitter",
    handle: "@example",
    url: "https://twitter.com",
    icon: "twitter",
  },
];

export const topics: Topic[] = [
  {
    icon: "talk",
    title: "First topic",
    text: "What you can talk about",
  },
  {
    icon: "chart",
    title: "Second topic",
    text: "What you can improve",
  },
  {
    icon: "sparkles",
    title: "Third topic",
    text: "What you know well",
  },
  {
    icon: "window",
    title: "Fourth topic",
    text: "What you can build",
  },
];

export const projects: Project[] = [
  {
    scene: "network",
    size: "wide",
    name: "Paper Planes",
    url: "https://example.com/planes",
    role: "Pilot",
    years: "Since 2024",
    text: "A made-up airline for letters. Describe the project so that somebody outside your field understands it, and say what your part was.",
  },
  {
    scene: "sleep",
    size: "half",
    name: "Night Shift",
    url: "https://example.com/night",
    role: "Night owl",
    years: "Since 2023",
    text: "Servers that go to sleep when nobody needs them and wake up when somebody comes.",
  },
  {
    scene: "flow",
    size: "half",
    name: "Helping Hands",
    role: "Co-Founder",
    years: "Since 2022",
    text: "Small helpers that pass work to each other until it is done.",
  },
  {
    scene: "shop",
    size: "half",
    name: "Shirt Show",
    role: "Host",
    years: "2021 - 2022",
    text: "A shop you can watch. Ask in the chat and buy the shirt.",
  },
  {
    scene: "coins",
    size: "half",
    name: "Piggy Bank",
    role: "Treasurer",
    years: "2019 - 2021",
    text: "Every minute you watch puts another coin on the pile.",
  },
  {
    scene: "route",
    size: "third",
    name: "Round Trip",
    role: "Developer at Example",
    shortRole: "Dev at Example",
    years: "2017 - 2019",
    text: "Five stops, one line and no traffic. The driver always knows which way to go next.",
  },
  {
    scene: "split",
    size: "third",
    name: "Tidy Desk",
    role: "Developer at Example",
    shortRole: "Dev at Example",
    years: "2012 - 2017",
    text: "A pile of papers that sorts itself. Every sheet ends up where somebody will find it.",
  },
  {
    scene: "lanes",
    size: "third",
    name: "Four Lanes",
    role: "Developer at Example",
    shortRole: "Dev at Example",
    years: "2008 - 2012",
    text: "Swimmers who never get tired. Everybody has a lane and nobody has to wait.",
  },
];
