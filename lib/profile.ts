export const profile = {
  name: "Opemipo Roberts",
  fullName: "Onaopemipo Roberts",
  role: "Full-stack engineer",
  location: "Nigeria",
  headline: "I build calm software for busy people.",
  intro:
    "Full-stack engineer working across Next.js, Go, Angular and React Native. I ship newsroom workflows, retail point-of-sale systems, learning platforms and offline-first mobile apps, often with a 3D touch.",
  // TODO: replace with the address you want public. Left blank, the contact form links to GitHub instead.
  email: "",
  resumeUrl: "",
  socials: [
    { label: "GitHub", href: "https://github.com/RobertsOpemipo" },
  ],
  verse: {
    text: "Whatever you do, work at it with all your heart, as working for the Lord.",
    ref: "Colossians 3:23",
  },
  beyond: [
    {
      key: "faith",
      title: "Faith first",
      body: "I serve on the sound team at church, which is why one of my favourite builds is a 3D patch guide for our stage boxes and amp racks.",
    },
    {
      key: "music",
      title: "Music",
      body: "Mixing desks, signal flow and a playlist for every kind of bug. Rhythm is a big part of how I think about motion in UI.",
    },
    {
      key: "ball",
      title: "Basketball",
      body: "Pickup runs keep me honest. Good teams share the ball, and good codebases share their components.",
    },
    {
      key: "tech",
      title: "Tech",
      body: "From ALX low-level C (shells, printf, Monty) to Go APIs with Postgres row-level security, I like knowing how things work underneath.",
    },
  ],
  stack: [
    "TypeScript", "Next.js", "React", "Angular", "React Native / Expo", "Go",
    "PostgreSQL", "Supabase", "Prisma", "Tailwind CSS", "Three.js / R3F", "Motion",
    "Python", "C", "Docker", "Vercel",
  ],
} as const;
