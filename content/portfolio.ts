export type ProjectSlug =
  | "toronto-road-safety"
  | "inventory-management"
  | "news-credibility-classifier"
  | "housing-price-prediction";

export interface ProjectSummary {
  slug: ProjectSlug;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  featured: boolean;
  problemStatement: string;
  contribution: string;
  engineeringDecisions: string[];
  challenges: string[];
  verifiedResults: string[];
  stack: string[];
  caseStudyPath: `/projects/${ProjectSlug}`;
  liveDemoLabel?: string;
  liveDemoHref?: string;
  githubUrl?: string;
  statusNote?: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  primary: boolean;
  summary: string;
  highlights: string[];
  technologies: string[];
}

export interface SkillItem {
  name: string;
  projectSlug?: ProjectSlug;
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  items: SkillItem[];
}

export const siteConfig = {
  name: "Brad Ramnarinesingh",
  monogram: "BR",
  role: "Software Developer",
  siteUrl: "https://brad1.dev",
  location: "Greater Toronto Area, Ontario, Canada",
  university: "University of Toronto",
  degree: "Honours Bachelor of Science, Computer Science",
  expectedGraduation: "Expected Spring 2027",
  availability: "Available for Spring 2027 New Graduate Roles",
  targetRoles: [
    "Software Developer",
    "Software Engineer",
    "Full-Stack Developer",
    "Junior Data Engineer",
    "Data Analyst",
    "Database Developer",
    "Applied Machine Learning",
  ],
  heroIntro:
    "I build web applications, relational data pipelines, and applied machine learning tools. Currently finishing my Computer Science degree at the University of Toronto while engineering Shopify storefront components, POS infrastructure, and product data workflows.",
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
    index: "01",
    title: "Toronto Road Safety Analytics",
    subtitle: "Geospatial Data Engineering & Pedestrian Collision Analysis (2022–2025)",
    category: "Databases & Geospatial Analytics",
    featured: true,
    problemStatement:
      "Raw collision counts across Toronto's 158 neighbourhoods overstate risk in large, road-dense districts while obscuring exposure-adjusted hotspots. Decision-makers need reconciled spatial aggregations across multiple exposure denominators.",
    contribution:
      "Collaborated with my University of Toronto GGR381 student project group on the PostgreSQL/PostGIS and QGIS pedestrian collision analysis, then independently built the dedicated database repository integration and interactive web analytics case study.",
    engineeringDecisions: [
      "Normalized raw injury counts against population, road-network length, and pedestrian-network exposure using projected metric coordinate transformations (ST_Transform) and GiST spatial indexing.",
      "Separated citywide totals (4,323 injury events) from neighbourhood-assigned records (4,086) and prevented combining overlapping severity populations or divergent query denominators (4,416 and 6,020).",
      "Consumes validated static JSON, CSV, and GeoJSON exports from toronto-road-safety-analytics so the public portfolio never connects directly to an academic database.",
    ],
    challenges: [
      "Reconciling 237 unassigned citywide injury records occurring near neighbourhood boundaries or lacking valid polygon assignment.",
      "Documenting coordinate displacement and generalization limits so outputs avoid unsupported intersection-versus-midblock claims.",
    ],
    verifiedResults: [
      "4,323 pedestrian injury events & 94 fatal events across 158 neighbourhoods (2022–2025).",
      "+19.74% rise in annual injury events from 2022 (922) to 2025 (1,104), peaking at 1,173 in 2024.",
      "Wexford/Maryvale ranked #1 by raw count (92) but dropped to #40 once normalized by road length.",
    ],
    stack: ["PostgreSQL", "PostGIS", "SQL", "QGIS", "Spatial Indexing", "Next.js", "TypeScript"],
    caseStudyPath: "/projects/toronto-road-safety",
    githubUrl: "https://github.com/Bradramnarinesingh/toronto-road-safety-analytics",
    liveDemoLabel: "Explore Interactive Analysis",
    liveDemoHref: "/projects/toronto-road-safety#dashboard",
  },
  {
    slug: "inventory-management",
    index: "02",
    title: "Inventory Management System",
    subtitle: "Retail SKU Validation, Stock Tracking & CSV Import Sandbox",
    category: "Full-Stack & Product Data Systems",
    featured: true,
    problemStatement:
      "Multi-location retail operations frequently suffer from duplicate SKUs, malformed UPC/EAN barcodes, inconsistent supplier pricing, and silent stockouts when importing vendor spreadsheets.",
    contribution:
      "Designed and implemented a structured retail inventory web application modeling SKU, barcode, supplier, category, pricing, quantity, and reorder workflows, paired with an isolated client-side interactive sandbox built for this portfolio.",
    engineeringDecisions: [
      "Enforced strict schema validation for SKU formats, numeric barcode check digits/lengths, non-negative quantities, and duplicate detection before records enter state.",
      "Built a multi-row CSV import previewer that flags malformed rows, duplicate SKUs, and missing suppliers before commit, plus spreadsheet-formula-safe CSV export.",
      "Scoped the public demonstration strictly to isolated browser storage (localStorage) with resettable synthetic catalog data and zero shared production mutation.",
    ],
    challenges: [
      "Catching subtle duplicate conflicts across case-insensitive SKUs and shared manufacturer barcodes during batch CSV ingestion.",
      "Preventing CSV formula injection (=, +, -, @ prefixes) when exporting operational reports for Excel.",
    ],
    verifiedResults: [
      "Full client-side CRUD, real-time search, category & supplier filtering, low-stock threshold alerts, and duplicate scanner.",
      "Interactive CSV import dry-run validator with row-level diagnostics and one-click synthetic catalog reset.",
    ],
    stack: ["React", "TypeScript", "Next.js", "CSV Parsing", "Data Validation", "SQL Modeling"],
    caseStudyPath: "/projects/inventory-management",
    liveDemoLabel: "Launch Interactive Sandbox",
    liveDemoHref: "/projects/inventory-management#sandbox",
  },
  {
    slug: "news-credibility-classifier",
    index: "03",
    title: "News Credibility Classifier",
    subtitle: "TF-IDF + Stylometric Neural Text Classification Pipeline",
    category: "Applied Machine Learning & NLP",
    featured: true,
    problemStatement:
      "Automated news credibility triage requires separating lexical and stylistic signals (vocabulary distribution, punctuation bursts) from raw article text while staying transparent about model scope and dataset bias.",
    contribution:
      "Implemented the end-to-end Python preprocessing, TF-IDF vectorization, stylometric punctuation-ratio feature extraction, and Keras feed-forward neural network classifier in the fake-news-detector repository.",
    engineeringDecisions: [
      "Combined a 5,000-feature TF-IDF sparse document representation with a custom excessive-punctuation ratio feature (counting '!!'/'??' clusters relative to total '!'/'?' marks).",
      "Used a regularized two-hidden-layer Keras MLP (512 -> 256 -> 1 sigmoid) with 0.6 Dropout on both hidden layers and binary cross-entropy loss.",
      "Documented dataset-split leakage (fitting TfidfVectorizer prior to train_test_split) and framed the system strictly as a supervised text classifier rather than a factual verification engine.",
    ],
    challenges: [
      "Preventing overfitting on stylistic publisher cues present in benchmark news corpora.",
      "Ensuring transparent evaluation reporting without fabricating missing confusion matrices or unarchived training metrics.",
    ],
    verifiedResults: [
      "Reproducible 5,001-feature preprocessing pipeline (5,000 TF-IDF tokens + 1 punctuation ratio).",
      "Interactive deterministic preprocessing & feature-extraction inspector mirroring exact clean_text() logic from fake_news.py.",
    ],
    stack: ["Python", "TensorFlow / Keras", "Scikit-Learn", "TF-IDF", "NLTK", "NLP"],
    caseStudyPath: "/projects/news-credibility-classifier",
    githubUrl: "https://github.com/Bradramnarinesingh/fake-news-detector",
    liveDemoLabel: "Inspect NLP Pipeline",
    liveDemoHref: "/projects/news-credibility-classifier#pipeline-inspector",
  },
];

export const secondaryProjects: ProjectSummary[] = [
  {
    slug: "housing-price-prediction",
    index: "04",
    title: "Housing Price Prediction (Peel Region)",
    subtitle: "Historical Resale Analysis (2005–2022) & Gradient Boosting Regression",
    category: "Data Analysis & Regression Modeling",
    featured: false,
    problemStatement:
      "Analyzing 18 years of resale housing prices across Peel Region municipalities (Brampton, Caledon, Mississauga, and Peel aggregate) and evaluating tree-based regression limits on temporal extrapolation.",
    contribution:
      "Built the Python regression pipeline using GradientBoostingRegressor and StandardScaler on Peel Region resale CSV records (72 municipal-year observations), and audited the repository's documentation and temporal modeling assumptions.",
    engineeringDecisions: [
      "Trained a constrained GradientBoostingRegressor (100 estimators, learning_rate=0.1, max_depth=3) evaluated via Mean Absolute Error (MAE).",
      "Switched future out-of-sample projections to a damped compound-growth heuristic (80% of historical mean change with 0.9^years decay and 15% annual ceiling) because decision-tree ensembles cannot extrapolate past observed target bounds.",
      "Identified and documented the repository README discrepancy (which references Linear Regression and Java components) and cross-geography pct_change ordering bug.",
    ],
    challenges: [
      "Handling missing Condo_Apt values in Caledon (2005–2009) and non-stationary post-2020 price acceleration.",
      "Reconciling multi-municipality time-series rows before computing year-over-year percentage changes.",
    ],
    verifiedResults: [
      "Verified 18-year Peel Region dataset (2005–2022): Brampton +317.2% (8.77% CAGR), Caledon +314.8% (8.73% CAGR), Peel +287.6% (8.30% CAGR), Mississauga +260.2% (7.83% CAGR).",
      "Interactive municipal comparison explorer powered directly by the repository's verified 72-row CSV.",
    ],
    stack: ["Python", "Pandas", "Scikit-Learn", "Gradient Boosting", "Matplotlib"],
    caseStudyPath: "/projects/housing-price-prediction",
    githubUrl: "https://github.com/Bradramnarinesingh/House-Prices-Prediction",
    liveDemoLabel: "View Case Study & Data",
    liveDemoHref: "/projects/housing-price-prediction#explorer",
  },
];

export const allProjects: ProjectSummary[] = [...featuredProjects, ...secondaryProjects];

export const experienceList: ExperienceItem[] = [
  {
    company: "King & Heartlake / Tav Schembri Real Estate",
    role: "E-Commerce & IT Specialist",
    period: "Jan 2025 – Present",
    location: "Caledon, ON",
    primary: true,
    summary:
      "Own Shopify storefront updates, multi-location POS hardware/software reliability, and supplier catalog data quality across retail and business systems.",
    highlights: [
      "Developed and maintained Shopify storefront components, improving product presentation, navigation, responsive layout, and day-to-day usability.",
      "Configured and supported Shopify POS infrastructure and retail devices including POS Go terminals, iPads, barcode scanners, receipt printers, and staff accounts.",
      "Standardised and mapped more than 200 product variants from raw supplier catalogs into structured storefront templates.",
      "Prepared and validated inventory imports across two retail locations, aligning stock counts and location assignments.",
      "Cleaned and reconciled SKU, barcode, supplier, pricing, and inventory datasets prior to production catalog uploads.",
      "Identified duplicate, missing, and inconsistent product records and inventory discrepancies to prevent checkout and fulfillment errors.",
      "Created internal technical documentation and resolved operational issues across web updates, POS workflows, and retail devices.",
    ],
    technologies: [
      "Shopify",
      "Shopify POS",
      "HTML / CSS",
      "CSV / Data Validation",
      "SKU & Barcode Workflows",
      "Technical Documentation",
    ],
  },
  {
    company: "Peel Hardware and Supply",
    role: "Sales Associate",
    period: "May 2023 – Jan 2025",
    location: "Caledon, ON",
    primary: false,
    summary:
      "Operated in a high-SKU retail environment supporting inventory organization, floor replenishment, and technical product matching.",
    highlights: [
      "Maintained inventory organization, restocking accuracy, and product accessibility across sales floor and storage areas.",
      "Diagnosed customer requirements, compared technical hardware specifications, and recommended appropriate options based on use case and stock availability.",
    ],
    technologies: ["High-SKU Retail Operations", "Inventory Control", "Technical Product Advising"],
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

export const skillCategories: SkillCategory[] = [
  {
    id: "languages",
    title: "Programming Languages",
    description: "Primary languages used across web applications, relational queries, and ML pipelines.",
    items: [
      { name: "Python", projectSlug: "news-credibility-classifier" },
      { name: "TypeScript", projectSlug: "inventory-management" },
      { name: "JavaScript", projectSlug: "inventory-management" },
      { name: "SQL", projectSlug: "toronto-road-safety" },
      { name: "Java" },
      { name: "HTML5 & CSS3" },
    ],
  },
  {
    id: "web",
    title: "Frontend & Backend Development",
    description: "Component architecture, responsive interfaces, and structured CRUD workflows.",
    items: [
      { name: "React", projectSlug: "inventory-management" },
      { name: "Next.js", projectSlug: "toronto-road-safety" },
      { name: "REST APIs", projectSlug: "inventory-management" },
      { name: "CRUD Systems", projectSlug: "inventory-management" },
      { name: "Responsive & Accessible UI" },
      { name: "JSON Schema & Validation", projectSlug: "inventory-management" },
    ],
  },
  {
    id: "data",
    title: "Databases & Data Engineering",
    description: "Relational schema design, spatial SQL, ETL cleaning, and reconciliation checks.",
    items: [
      { name: "PostgreSQL", projectSlug: "toronto-road-safety" },
      { name: "PostGIS", projectSlug: "toronto-road-safety" },
      { name: "Relational Modelling", projectSlug: "inventory-management" },
      { name: "Spatial Indexing (GiST)", projectSlug: "toronto-road-safety" },
      { name: "ETL & CSV Workflows", projectSlug: "inventory-management" },
      { name: "Data Validation & Cleaning", projectSlug: "housing-price-prediction" },
      { name: "Pandas", projectSlug: "housing-price-prediction" },
    ],
  },
  {
    id: "ml",
    title: "Machine Learning",
    description: "Supervised text classification, tree-based regression, feature pipelines, and honest error analysis.",
    items: [
      { name: "Scikit-Learn", projectSlug: "housing-price-prediction" },
      { name: "TensorFlow / Keras", projectSlug: "news-credibility-classifier" },
      { name: "NLP & TF-IDF", projectSlug: "news-credibility-classifier" },
      { name: "Feature Engineering", projectSlug: "news-credibility-classifier" },
      { name: "Model Evaluation", projectSlug: "housing-price-prediction" },
      { name: "Matplotlib", projectSlug: "housing-price-prediction" },
    ],
  },
  {
    id: "geospatial",
    title: "Geospatial Computing",
    description: "Spatial joins, coordinate transformations, and denominator-normalized mapping.",
    items: [
      { name: "PostGIS Spatial SQL", projectSlug: "toronto-road-safety" },
      { name: "QGIS", projectSlug: "toronto-road-safety" },
      { name: "Coordinate Transformations (SRID)", projectSlug: "toronto-road-safety" },
      { name: "Choropleth Mapping", projectSlug: "toronto-road-safety" },
    ],
  },
  {
    id: "tools",
    title: "Development & Deployment Tools",
    description: "Version control, CI automation, browser verification, and deployment workflows.",
    items: [
      { name: "Git & GitHub" },
      { name: "GitHub Actions CI" },
      { name: "Vercel" },
      { name: "Playwright Testing" },
      { name: "Technical Documentation" },
    ],
  },
  {
    id: "ecommerce",
    title: "E-Commerce Platforms",
    description: "Production retail storefronts, POS hardware ecosystems, and catalog ingestion.",
    items: [
      { name: "Shopify Storefront" },
      { name: "Shopify POS" },
      { name: "Variant & Catalog Mapping" },
      { name: "SKU & Barcode Operations", projectSlug: "inventory-management" },
      { name: "WordPress" },
    ],
  },
];

export const aboutCopy = {
  lead:
    "I'm a Computer Science student at the University of Toronto (graduating Spring 2027) focused on building dependable web applications, structured data workflows, and practical machine learning systems.",
  paragraphs: [
    "Most of my engineering work sits where software meets messy real-world data—whether that means reconciling spatial collision datasets across 158 Toronto neighbourhoods in PostgreSQL/PostGIS, validating multi-location SKU and barcode imports for retail operations, or evaluating why a machine learning model behaves the way it does on edge cases.",
    "Outside of software and data systems, I have a strong interest in automotive engineering and mechanical diagnostics. I enjoy taking apart complex systems—digital or mechanical—understanding every constraint, and leaving them cleaner and more reliable than I found them.",
  ],
} as const;
