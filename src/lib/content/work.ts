export type WorkEntry = {
  title: string;
  href?: string;
  description?: string;
};

export const workEntries: WorkEntry[] = [
  { title: "Sensible", href: "https://sensible.so", description: "Structured data extraction" },
  {
    title: "Newfront Insurance",
    href: "https://newfront.com",
    description: "Modern retail insurance brokerage",
  },
  { title: "Sidewire", description: "Political discussion platform" },
  {
    title: "Iodine",
    href: "https://goodrx.com",
    description: "Public healh data (purchased by GoodRx)",
  },
];
