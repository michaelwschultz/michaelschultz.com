export type CaseStudyScreenshot = {
  src: string;
  alt: string;
  caption?: string;
};

export type CaseStudyMetric = {
  value: string;
  label: string;
};

export type CaseStudy = {
  id: string;
  organization: string;
  href?: string;
  role: string;
  headline: string;
  summary: string;
  challenge: string;
  solution: string;
  metrics: CaseStudyMetric[];
  highlights: string[];
  /**
   * Drop real interface screenshots into `static/static/images/contracting/`
   * and list them here as `/static/images/contracting/filename.png`.
   */
  screenshots: CaseStudyScreenshot[];
};

export type CapabilityIcon = "layers" | "workflow" | "layout" | "code";

export type Capability = {
  id: string;
  icon: CapabilityIcon;
  title: string;
  description: string;
  span: "wide" | "narrow";
  surface: "tinted" | "glass" | "forest" | "bordered";
};

export type AudienceTrack = {
  id: string;
  title: string;
  lead: string;
  points: string[];
  note: string;
};

export type ProcessStep = {
  number: string;
  title: string;
  description: string;
};

export type PastSystem = {
  name: string;
  href?: string;
  focus: string;
};

export const contractingMeta = {
  title: "Contracting",
  description:
    "Custom workflows, internal tools, and software systems designed and built for non-profits and businesses.",
  contactSubject: "Contracting inquiry",
  primaryCtaLabel: "Start a conversation",
  portrait: "/static/images/contracting/michael-portrait.jpg",
} as const;

export const featuredCaseStudies: CaseStudy[] = [
  {
    id: "newfront",
    organization: "Newfront",
    href: "https://newfront.com",
    role: "Early Design & Frontend Engineering",
    headline: "Turning multi-hour insurance operations into minutes of guided software.",
    summary:
      "I joined Newfront as an early team member and helped grow the modern insurance brokerage from 7 to 300 people. Years later, the company sold for $1.3 billion.",
    challenge:
      "Commercial insurance runs on dense paperwork, repetitive data entry, and slow back-and-forth across carriers and clients. Account managers and brokers were spending hours stitching together documents, spreadsheets, and email threads for every renewal and submission.",
    solution:
      "I designed and helped build the web interfaces powering Newfront’s internal broker and account manager platforms. By studying how teams actually worked day to day, we turned fragile manual checklists into clear, automated workflows that cut routine tasks from hours down to minutes.",
    metrics: [
      { value: "7 to 300", label: "Team growth during my tenure" },
      { value: "$1.3B", label: "Subsequent acquisition value" },
      { value: "Hours to min", label: "Routine broker workflow speed" },
    ],
    highlights: [
      "Designed and built core web interfaces for account manager and broker platforms",
      "Replaced manual multi-step insurance operations with guided, automated workflows",
      "Partnered directly with non-technical operators to ship tools people actually adopted",
      "Built interface foundations that scaled alongside rapid headcount and product growth",
    ],
    screenshots: [],
  },
];

export const pastSystems: PastSystem[] = [
  {
    name: "Sensible",
    href: "https://sensible.so",
    focus: "Structured document and data extraction interfaces",
  },
  {
    name: "Iodine",
    href: "https://goodrx.com",
    focus: "Public health data tools, later acquired by GoodRx",
  },
  {
    name: "Hemolog",
    href: "https://hemolog.com",
    focus: "Clear, accessible health tracking software for people with Hemophilia",
  },
];

export const capabilities: Capability[] = [
  {
    id: "internal-tools",
    icon: "layers",
    title: "Internal tools & operational platforms",
    description:
      "Custom web applications that replace brittle spreadsheets, manual copy-pasting, and scattered tabs with one focused workspace built for your team.",
    span: "wide",
    surface: "tinted",
  },
  {
    id: "workflow-automation",
    icon: "workflow",
    title: "Workflow & process automation",
    description:
      "Mapping slow, error-prone routines and turning them into reliable software pipelines that give staff back hours every week.",
    span: "narrow",
    surface: "forest",
  },
  {
    id: "interface-design",
    icon: "layout",
    title: "Human-centered interface design",
    description:
      "Clear information architecture and calm, usable screens designed directly with the people who rely on them every day.",
    span: "narrow",
    surface: "glass",
  },
  {
    id: "end-to-end-delivery",
    icon: "code",
    title: "Design and engineering in one person",
    description:
      "Nothing gets lost between wireframes and production code. I sit with your team, design the system, and build the software end to end.",
    span: "wide",
    surface: "bordered",
  },
];

export const audienceTracks: AudienceTrack[] = [
  {
    id: "non-profits",
    title: "Non-profits & mission-driven teams",
    lead: "Small teams often carry heavy operational loads with patchwork tools and zero spare time.",
    points: [
      "Streamlining intake, case management, and volunteer or member workflows",
      "Automating recurring reporting, exports, and administrative handoffs",
      "Building approachable internal tools that staff can learn in minutes, not weeks",
    ],
    note: "Flexible scoping for organizations putting people and community first.",
  },
  {
    id: "businesses",
    title: "Businesses & growing operations",
    lead: "Real operations outgrow off-the-shelf SaaS long before you need a large engineering department.",
    points: [
      "Designing and shipping custom broker, ops, or account management portals",
      "Connecting fragmented data sources into clean, dependable internal interfaces",
      "Turning institutional knowledge in spreadsheets into durable company software",
    ],
    note: "Focused engagements designed to deliver measurable time savings quickly.",
  },
];

export const processSteps: ProcessStep[] = [
  {
    number: "01",
    title: "Shadow & map",
    description:
      "Watch how the work actually happens today, locate every bottleneck, and separate real needs from tool workarounds.",
  },
  {
    number: "02",
    title: "Design the workflow",
    description:
      "Sketch the simplest interface and process that removes friction without forcing your team into rigid software.",
  },
  {
    number: "03",
    title: "Build in short loops",
    description:
      "Ship working software early so the people doing the job can click through real screens and shape the result.",
  },
  {
    number: "04",
    title: "Hand off cleanly",
    description:
      "Leave behind maintainable code, clear documentation, and a system your organization understands and owns.",
  },
];
