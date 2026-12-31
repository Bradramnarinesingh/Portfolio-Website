export type ProjectSlug =
  | "toronto-road-safety"
  | "inventory-management"
  | "news-credibility-classifier"
  | "housing-price-prediction";

export interface ProjectSummary {
  slug: ProjectSlug;
  title: string;
  subtitle: string;
  shortDescription: string;
  category: string;
  featured: boolean;
  accent: string;
  cardTech: string[];
  stack: string[];
  verifiedResults: string[];
  caseStudyPath: `/projects/${ProjectSlug}`;
  githubUrl?: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  homepageHighlights: string[];
  highlights: string[];
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export const siteConfig = {
  name: "Brad Ramnarinesingh",
  wordmark: "Brad.",
  role: "Software Developer",
  siteUrl: "https://brad1.dev",
  location: "Toronto, ON",
  fullLocation: "Greater Toronto Area, Ontario, Canada",
  university: "University of Toronto",
  degree: "Honours Bachelor of Science, Computer Science Major",
  expectedGraduation: "Expected Spring 2027",
  email: "bradramnarinesingh@gmail.com",
  links: {
    github: "https://github.com/Bradramnarinesingh",
    linkedin: "https://www.linkedin.com/in/brad-ramnarinesingh/",
    portfolioRepo: "https://github.com/Bradramnarinesingh/Portfolio-Website",
    resumePdf: "/files/brad_ramnarinesingh_resume.pdf",
    resumePage: "/resume",
  },
} as const;

export const featuredProjects: ProjectSummary[] = [
  {
    slug: "toronto-road-safety",
    title: "Toronto Road Safety Analytics",
    subtitle: "Our University of Toronto team studied collisions involving pedestrians. Explore how PostgreSQL and PostGIS reveal different patterns across 158 neighbourhoods when counts are adjusted for road length or population (2022–2025).",
    shortDescription:
      "Wexford/Maryvale ranked first for injury collisions and 40th per kilometre of road. Explore how the rankings change across 158 Toronto neighbourhoods.",
    category: "Geospatial Data Engineering",
    featured: true,
    accent: "rgba(92, 184, 214, 0.24)",
    cardTech: ["PostgreSQL", "PostGIS", "SQL", "QGIS"],
    stack: ["PostgreSQL", "PostGIS", "Python", "SQL", "QGIS", "GeoJSON", "TypeScript"],
    verifiedResults: [
      "Analysed 6,020 pedestrian collisions (4,323 injury, 94 fatal; 1 overlap = 4,416 injury-or-fatal) across 158 Toronto neighbourhoods (2022–2025).",
      "+19.74% rise in annual injury collisions from 2022 (922) to 2025 (1,104), with 34.1% concentrated in October–December.",
      "Road-length normalisation shifts Wexford/Maryvale from #1 raw (92) to #40, while Yonge-Bay Corridor moves from #6 to #1 across all three normalised denominators.",
    ],
    caseStudyPath: "/projects/toronto-road-safety",
    githubUrl: "https://github.com/Bradramnarinesingh/toronto-road-safety-analytics",
  },
  {
    slug: "inventory-management",
    title: "Inventory Management System",
    subtitle: "Preview a supplier CSV across two stores. The validator flags duplicate SKUs and barcodes before any inventory changes.",
    shortDescription:
      "Test a supplier file against two stores’ inventory. Catch duplicate SKUs, check the value of incoming stock and import only valid rows.",
    category: "Full-Stack & Data Workflows",
    featured: true,
    accent: "rgba(124, 152, 255, 0.24)",
    cardTech: ["React", "TypeScript", "Next.js", "SQL"],
    stack: ["React", "TypeScript", "Next.js", "CSV Parsing", "Schema Validation", "PostgreSQL"],
    verifiedResults: [
      "Client-side CRUD workspace with SKU/barcode format validation, duplicate detection, and per-location low-stock tracking.",
      "Dry-run CSV import previewer flagging malformed rows and duplicate keys before commit, paired with formula-safe CSV export.",
    ],
    caseStudyPath: "/projects/inventory-management",
    githubUrl: `${siteConfig.links.portfolioRepo}/blob/master/components/inventory/InventorySandbox.tsx`,
  },
  {
    slug: "news-credibility-classifier",
    title: "News Credibility Classifier",
    subtitle: "See how a headline becomes input for a Keras classifier. The interactive demo shows preprocessing and the limits of using writing style to assess credibility.",
    shortDescription:
      "Edit a headline to see which words and punctuation reach a Keras classifier and why those signals alone can’t establish accuracy.",
    category: "Applied Machine Learning",
    featured: true,
    accent: "rgba(138, 146, 255, 0.22)",
    cardTech: ["Python", "TensorFlow", "Scikit-Learn", "NLP"],
    stack: ["Python", "TensorFlow / Keras", "Scikit-Learn", "TF-IDF", "NLTK"],
    verifiedResults: [
      "5,001-feature text preprocessing pipeline (5,000 TF-IDF terms + excessive punctuation ratio) feeding a 512 → 256 → 1 Keras MLP with 0.6 Dropout.",
      "Interactive deterministic preprocessing inspector mirroring clean_text() directly, with transparent scope and split-leakage notes.",
    ],
    caseStudyPath: "/projects/news-credibility-classifier",
    githubUrl: "https://github.com/Bradramnarinesingh/fake-news-detector",
  },
];

export const secondaryProjects: ProjectSummary[] = [
  {
    slug: "housing-price-prediction",
    title: "Housing Price Prediction (Peel Region)",
    subtitle: "Compare resale prices by municipality and home type from 2005 to 2022, then see why a Gradient Boosting model struggles to predict prices beyond its training period.",
    shortDescription:
      "Compare 18 years of Peel resale prices and see where Gradient Boosting struggles to extrapolate.",
    category: "Data Analysis & Regression",
    featured: false,
    accent: "rgba(74, 186, 160, 0.2)",
    cardTech: ["Python", "Pandas", "Scikit-Learn"],
    stack: ["Python", "Pandas", "Scikit-Learn", "Gradient Boosting", "Matplotlib"],
    verifiedResults: [
      "Verified 18-year Peel Region dataset (72 rows): Brampton +317.2%, Caledon +314.8%, Peel +287.6%, Mississauga +260.2% (2005–2022).",
      "Documented tree-ensemble extrapolation constraints, README mismatches, and cross-geography ordering bugs.",
    ],
    caseStudyPath: "/projects/housing-price-prediction",
    githubUrl: "https://github.com/Bradramnarinesingh/House-Prices-Prediction",
  },
];

export const allProjects: ProjectSummary[] = [...featuredProjects, ...secondaryProjects];

export const experienceList: ExperienceItem[] = [
  {
    company: "King & Heartlake / Tav Schembri Real Estate",
    role: "E-Commerce & IT Specialist",
    period: "Jan 2025 – Present",
    location: "Caledon, ON",
    homepageHighlights: [
      "Build and maintain Shopify storefront components, improving navigation, layout, and day-to-day usability.",
      "Clean, standardise, and map 200+ supplier product variants, SKUs, barcodes, and inventory imports across two retail locations.",
      "Configure and support Shopify POS hardware, retail devices, and internal technical documentation.",
    ],
    highlights: [
      "Built, edited, and maintained Shopify storefront content and page components, improving product presentation, navigation, responsive layout, and overall site usability.",
      "Configured and supported Shopify POS systems including POS Go terminals, iPads, barcode scanners, receipt printers, user accounts, and retail workflows.",
      "Cleaned, standardised, and mapped over 200 product variants and supplier product datasets containing SKUs, barcodes, categories, pricing, and inventory data across two retail locations.",
      "Identified missing values, duplicate records, inconsistent product information, and inventory discrepancies to improve product data quality and system reliability.",
      "Provided technical troubleshooting and documentation for web updates, retail devices, POS systems, software configuration, and internal business technology.",
    ],
  },
  {
    company: "Peel Hardware and Supply",
    role: "Sales Associate",
    period: "May 2023 – Jan 2025",
    location: "Caledon, ON",
    homepageHighlights: [
      "Maintained inventory organisation, replenishment accuracy, and stock accessibility in a high-SKU retail environment.",
      "Diagnosed customer requirements and matched technical hardware options to use case and stock availability.",
    ],
    highlights: [
      "Supported inventory, merchandising, product organisation, restocking, and customer service in a high-SKU retail environment.",
      "Diagnosed customer requirements, compared technical product options, and recommended appropriate solutions based on use case and availability.",
    ],
  },
];

export const education = {
  institution: "University of Toronto",
  degree: "Honours Bachelor of Science, Computer Science Major",
  expectedGraduation: "Expected Spring 2027",
  location: "Toronto, ON",
  coursework: [
    "Data Structures & Algorithms",
    "Databases",
    "Software Engineering",
    "Probability & Statistics",
    "Linear Algebra & Calculus",
    "Data Analysis",
    "Machine Learning Concepts",
    "Geospatial Computing",
  ],
} as const;

export const skillGroups: SkillGroup[] = [
  {
    label: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "SQL", "Java", "HTML / CSS"],
  },
  {
    label: "Web & Systems",
    items: ["React", "Next.js", "REST APIs", "Shopify", "Shopify POS", "WordPress"],
  },
  {
    label: "Data & ML",
    items: ["PostgreSQL", "PostGIS", "QGIS", "Pandas", "Scikit-Learn", "TensorFlow", "NLP / TF-IDF"],
  },
  {
    label: "Tools",
    items: ["Git", "GitHub Actions", "Vercel", "Playwright", "Docker"],
  },
];

export const aboutCopy = {
  lead:
    "I'm studying Computer Science at the University of Toronto, graduating in Spring 2027 — building web software, spatial data pipelines, and applied machine learning tools.",
  paragraphs: [
    "Most of my work lives where software meets messy real-world data: writing PostgreSQL and PostGIS queries over municipal collision records, validating multi-location retail SKU and barcode catalogues in TypeScript and React, or inspecting how an NLP pipeline behaves on edge cases.",
    "Outside of code, I spend time around automotive engineering and mechanical diagnostics. I enjoy taking apart complex systems, understanding their constraints, and leaving them simpler and more reliable.",
  ],
} as const;
