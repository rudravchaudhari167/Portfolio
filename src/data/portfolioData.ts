export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  year: string;
  category: string;
  summary: string;
  problem: string;
  architecture: string;
  image: string;
  imageAlt: string;
  imageSurface: string;
  githubUrl: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  features: string[];
  featured: boolean;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  platform?: string;
  date: string;
  category: 'CS & Java' | 'AI & Data' | 'Testing & QA' | 'Database' | 'Community';
  subject: string;
  credentialId?: string;
  verifyUrl?: string;
  pdfUrl: string;
  thumbUrl: string;
  aspectClass: string;
}

export interface SkillGroup {
  index: string;
  category: string;
  summary: string;
  items: string[];
}

export const PROFILE = {
  name: 'Rudra Chaudhari',
  fullName: 'Rudra Vijay Chaudhari',
  role: 'Computer Science Undergraduate & Software Developer',
  location: 'Pune, India',
  timezone: 'Asia/Kolkata',
  university: 'D Y Patil International University, Akurdi, Pune',
  degree: 'B.Tech in Computer Science and Engineering',
  year: '2nd Year Undergraduate',
  email: 'rudravchaudhari167@gmail.com',
  phone: '+91 8788738105',
  phoneHref: 'tel:+918788738105',
  github: 'https://github.com/rudravchaudhari167',
  githubHandle: 'github.com/rudravchaudhari167',
  linkedin: 'https://www.linkedin.com/in/rudra-chaudhari-388592311/',
  linkedinHandle: 'linkedin.com/in/rudra-chaudhari-388592311',
  leetcode: 'https://leetcode.com/u/Rudra_Chaudhari167/',
  leetcodeHandle: 'leetcode.com/u/Rudra_Chaudhari167',
  availability: 'Open to SDE & Backend Internships',
  heroSummary:
    'Second-year B.Tech CSE student focused on Java, Spring Boot backends, Data Structures & Algorithms, and AI-enabled web applications — building software that stays clean under real constraints.',
  aboutParagraphs: [
    'I am a second-year Computer Science and Engineering undergraduate at D Y Patil International University, Akurdi, Pune. Most of my energy goes into understanding how software behaves beneath the interface — designing relational schemas, structuring REST APIs in Java and Spring Boot, and turning algorithmic theory into working systems.',
    'Over the past year I have built a full-stack finance tracker powered by Spring AI and MySQL, a conflict-free examination scheduling engine using Welsh-Powell graph coloring and backtracking, an offline-first vector drawing workspace with IndexedDB persistence, and an interactive WebGL winter experience.',
    'Alongside coursework, I practice Data Structures & Algorithms consistently on LeetCode and strengthen my engineering habits through verified coursework in RDBMS, Software Quality Assurance, Java, Data Wrangling, and AI-assisted development.',
  ],
};

export const HERO_STATS = [
  { value: '04', label: 'Featured Builds' },
  { value: '14', label: 'Verified Credentials' },
  { value: '45', label: 'LeetCode Solved' },
  { value: 'Java 21', label: 'Primary Stack' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'spendl',
    index: '01',
    title: 'Spendl',
    subtitle: 'Full-Stack Personal Finance & AI Insights Platform',
    year: '2026',
    category: 'Full-Stack · Backend · AI',
    summary:
      'A personal finance and student allowance tracker pairing a Java 21 Spring Boot & MySQL backend with Spring AI financial analytics, anomaly alerts, and an interactive React 19 dashboard.',
    problem:
      'Students managing irregular pocket money and monthly allowances rarely know their true safe daily spending limit once fixed commitments and emergency reserves are accounted for.',
    architecture:
      'Built on Spring Boot 4, Spring Data JPA, Hibernate, Bean Validation, and MySQL with 23 REST endpoints across Transaction, Allowance, and AI Financial controllers. Spring AI 2.0.1 powers an insights dashboard, smart monthly budget recommendations, and a DB-grounded assistant chatbot with smart offline fallback. Service logic uses BigDecimal arithmetic and is covered by JUnit 5 and Mockito tests.',
    image: '/projects/spendl.webp',
    imageAlt: 'Spendl dashboard showing balance metrics, spending overview chart, Student Survival Mode, and AI Insights panel',
    imageSurface: '#F5EFE7',
    githubUrl: 'https://github.com/rudravchaudhari167/ExpensesTracker',
    metrics: [
      { label: 'REST Endpoints', value: '23' },
      { label: 'Backend', value: 'Java 21' },
      { label: 'AI Engine', value: 'Spring AI' },
    ],
    stack: [
      'Java 21',
      'Spring Boot 4',
      'Spring AI 2.0',
      'MySQL',
      'JPA / Hibernate',
      'React 19',
      'Recharts',
      'JUnit 5',
      'Mockito',
    ],
    features: [
      'RESTful CRUD APIs for transactions, allowance cycles, and top-up events with global exception handling',
      'Spring AI insights dashboard generating health scores, spending comparisons, anomaly alerts, and budget advice',
      'Interactive AI financial assistant chatbot grounded strictly in real transaction records with offline smart fallback',
      'Student Survival Mode calculating safe daily spending limits, reserves, and 7-day expenditure diagnostics',
      'Responsive React 19 + Recharts dashboard with live search, category/type filters, and multi-currency support (INR, USD, EUR, GBP)',
      'JUnit 5 & Mockito unit tests covering transaction, allowance, and AI analytics services',
    ],
    featured: true,
  },
  {
    id: 'examia',
    index: '02',
    title: 'Examia',
    subtitle: 'Algorithmic Examination Timetable Generator',
    year: '2026',
    category: 'Algorithms · Java · Full-Stack',
    summary:
      'An automated examination scheduling engine modeling student enrollment conflicts as an undirected graph G = (V, E), solved with Welsh-Powell greedy coloring and recursive backtracking DFS.',
    problem:
      'Manually scheduling university exams across shared student divisions and limited classroom capacities frequently produces overlapping papers and underutilized halls.',
    architecture:
      'Engineered with a decoupled dual-engine architecture: a zero-framework Java 21 backend using com.sun.net.httpserver with worker threads, custom JSON serialization, SQLite persistence, CSV/object-stream I/O, and a standalone Java Swing desktop GUI. Paired with a React 18 interface providing live SVG conflict-graph visualization and algorithm benchmarking.',
    image: '/projects/examia.webp',
    imageAlt: 'Examia academic timetable dashboard showing stored subjects, divisions, classrooms, and generate timetable action',
    imageSurface: '#F3ECEE',
    githubUrl: 'https://github.com/rudravchaudhari167/Examia',
    metrics: [
      { label: 'Greedy Runtime', value: 'O(V log V + E)' },
      { label: 'Backtracking', value: 'DFS Pruning' },
      { label: 'Interfaces', value: 'Web + Swing' },
    ],
    stack: [
      'Java 21',
      'Multithreading',
      'SQLite',
      'Java Swing',
      'React 18',
      'Tailwind CSS',
      'Graph Coloring',
      'Backtracking',
    ],
    features: [
      'Conflict graph builder linking subjects whenever enrolled student divisions intersect',
      'Welsh-Powell greedy graph coloring heuristic with explicit Comparator sorting and degree ordering',
      'Exact recursive backtracking DFS m-coloring solver with pruning to find minimum chromatic number',
      'Multithreaded Java HTTP REST server with synchronized request tracking and custom zero-dependency JSON parser',
      'Best-Fit Decreasing multi-classroom allocation mapping slots to real exam dates and sessions',
      'Dual frontends: interactive React 18 web workspace with SVG conflict graph and standalone Java Swing desktop GUI',
    ],
    featured: true,
  },
  {
    id: 'freecanvas',
    index: '03',
    title: 'FreeCanvas',
    subtitle: 'Offline-First Digital Drawing & Vector Workspace',
    year: '2026',
    category: 'Frontend · Canvas · TypeScript',
    summary:
      'A local-first browser drawing and ideation canvas powered by Fabric.js v7 with 34 shapes, freehand brushes, multi-font text, IndexedDB persistence, and multi-resolution export.',
    problem:
      'Most lightweight sketch tools either lock basic features behind accounts and cloud storage or lose responsiveness when handling shapes, layers, and touch gestures on mobile devices.',
    architecture:
      'Designed in React 19, TypeScript, and Vite around Fabric.js v7. Projects and uploaded image assets persist completely client-side inside IndexedDB (freecanvas_db) with debounced autosave and undo/redo history stacks — requiring zero backend, accounts, or API keys.',
    image: '/projects/freecanvas.webp',
    imageAlt: 'FreeCanvas minimal drawing workspace with floating left tool dock, right color properties inspector, and bottom zoom controls',
    imageSurface: '#ECEAE3',
    githubUrl: 'https://github.com/rudravchaudhari167/FreeCanvas',
    metrics: [
      { label: 'Vector Shapes', value: '34' },
      { label: 'Templates', value: '11' },
      { label: 'Export Scale', value: '1x–3x' },
    ],
    stack: [
      'React 19',
      'TypeScript',
      'Fabric.js v7',
      'IndexedDB',
      'Vite',
      'Canvas API',
    ],
    features: [
      'Smooth pen, sketch pencil, translucent marker/highlighter, eraser, straight connectors, and sticky notes',
      '34 categorized geometric and creative shapes with live color, stroke, fill, and opacity morphing',
      'Multi-font editable typography with bold, italic, underline, and alignment controls',
      '100% offline local persistence via IndexedDB with debounced autosave and project thumbnail gallery',
      '11 reusable structured templates plus bundled botanical SVG illustrations and stickers',
      'Dedicated mobile touch interactions, resize/rotate handles, and lossless 1x/2x/3x PNG & JPEG export',
    ],
    featured: true,
  },
  {
    id: 'frost',
    index: '04',
    title: 'FROST',
    subtitle: 'Interactive 3D Winter Atelier & Snow Globe Studio',
    year: '2026',
    category: 'Creative Dev · Three.js · Motion',
    summary:
      'An interactive Nordic-midnight web experience featuring a real-time Three.js 3D snow globe, customizable miniature village studios, Web Audio carols, and URL-shareable virtual gifts.',
    problem:
      'Building a richly interactive 3D creative experience on the web that still feels responsive, tactile, and graceful on mobile viewports without relying on heavy external media files.',
    architecture:
      'Engineered with React 18, TypeScript, Tailwind CSS v4, Framer Motion, and Three.js. Synthesizes all winter chimes, music-box carols, and ambient audio procedurally via the Web Audio API and encodes shareable snow globes and wrapped gift boxes directly inside self-contained URLs.',
    image: '/projects/frost.webp',
    imageAlt: 'FROST Nordic midnight invitation gate with frosted blue wax seal and serif display typography',
    imageSurface: '#0F1B29',
    githubUrl: 'https://github.com/rudravchaudhari167/FROST',
    metrics: [
      { label: '3D Engine', value: 'Three.js' },
      { label: 'Audio Assets', value: 'Procedural' },
      { label: 'Studios', value: '7' },
    ],
    stack: [
      'React 18',
      'TypeScript',
      'Three.js',
      'Framer Motion',
      'Tailwind CSS v4',
      'Web Audio API',
      'HTML5 Canvas',
    ],
    features: [
      'Animated invitation seal gate leading into a real-time drag-to-orbit, tap-to-shake 3D crystal snow globe',
      'Custom Snow Globe Atelier with dome shapes, pedestals, sky presets, miniatures, plaques, and URL sharing',
      'HTML5 Canvas colouring studio with scanline flood-fill paint bucket, sparkle brush, undo stack, and PNG export',
      'Interactive Winter Post Office to pack, seal, and share virtual gift boxes and playable music-box carols',
      'Zero-asset procedural Web Audio mixer combining hearth crackle, arctic wind, sleigh bells, and chimes',
      'Mobile-tuned touch handling, responsive grids, and accessible SVG fallback for WebGL contexts',
    ],
    featured: true,
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: '01',
    category: 'Programming Languages',
    summary: 'Core languages used across coursework, algorithms, backend APIs, and web applications.',
    items: ['Java (21 LTS)', 'C', 'TypeScript', 'JavaScript (ES2020+)', 'SQL'],
  },
  {
    index: '02',
    category: 'Backend Development',
    summary: 'Designing structured REST services, persistence layers, validation, and concurrent servers.',
    items: [
      'Spring Boot 4',
      'Spring Data JPA',
      'Hibernate',
      'RESTful APIs',
      'Bean Validation',
      'Multithreading',
      'Java HTTP Server',
    ],
  },
  {
    index: '03',
    category: 'Frontend Development',
    summary: 'Responsive, accessible interfaces with component architecture, charts, and motion.',
    items: [
      'React (18 / 19)',
      'Tailwind CSS',
      'HTML5 & CSS3',
      'Vite',
      'Framer Motion',
      'Fabric.js v7',
      'Three.js',
      'Recharts',
    ],
  },
  {
    index: '04',
    category: 'Databases & Storage',
    summary: 'Relational schema modeling, transactional persistence, and offline client storage.',
    items: ['MySQL', 'SQLite', 'RDBMS Design', 'IndexedDB'],
  },
  {
    index: '05',
    category: 'Testing & Developer Tools',
    summary: 'Unit testing, QA methodology, build pipelines, and modern developer tooling.',
    items: [
      'JUnit 5',
      'Mockito',
      'Software Testing & QA',
      'Git & GitHub',
      'Maven',
      'GitHub Copilot',
      'IntelliJ IDEA',
      'VS Code',
    ],
  },
  {
    index: '06',
    category: 'Computer Science Fundamentals',
    summary: 'Theoretical grounding applied directly in scheduling engines and LeetCode practice.',
    items: [
      'Data Structures & Algorithms',
      'Graph Coloring & DFS',
      'Dynamic Programming',
      'Sliding Window & Two Pointers',
      'Object-Oriented Design',
      'Computing Systems',
    ],
  },
  {
    index: '07',
    category: 'AI & Data Technologies',
    summary: 'Integrating LLM workflows into backend services and verified foundations in data preparation.',
    items: [
      'Spring AI 2.0',
      'LLM API Integration',
      'AI-Assisted Analytics',
      'Data Wrangling & Preprocessing',
    ],
  },
];

export const LEETCODE_STATS = {
  username: 'Rudra_Chaudhari167',
  profileUrl: 'https://leetcode.com/u/Rudra_Chaudhari167/',
  totalSolved: 45,
  easy: 14,
  medium: 30,
  hard: 1,
  topics: [
    'Arrays',
    'Binary Search',
    'Hash Tables',
    'Two Pointers',
    'Sorting',
    'Matrix',
    'Dynamic Programming',
    'Sliding Window',
  ],
};

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'dsa-bits-pilani',
    title: 'Data Structures and Algorithms',
    issuer: 'BITS Pilani',
    platform: 'Coursera',
    date: 'Nov 6, 2026',
    category: 'CS & Java',
    subject: 'Algorithms, Complexity & Core Data Structures',
    credentialId: 'SF1RRDF270J5',
    verifyUrl: 'https://coursera.org/verify/SF1RRDF270J5',
    pdfUrl: '/certificates/dsa-bits-pilani.pdf',
    thumbUrl: '/certificates/thumbs/dsa-bits-pilani.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'java-ibm',
    title: 'Java Programming for Beginners',
    issuer: 'IBM',
    platform: 'Coursera',
    date: 'Aug 16, 2026',
    category: 'CS & Java',
    subject: 'Core Java, OOP & Language Foundations',
    credentialId: 'PPSQET5FAYH8',
    verifyUrl: 'https://coursera.org/verify/PPSQET5FAYH8',
    pdfUrl: '/certificates/java-ibm.pdf',
    thumbUrl: '/certificates/thumbs/java-ibm.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'computing-systems-bits-pilani',
    title: 'Introduction to Computing Systems',
    issuer: 'BITS Pilani',
    platform: 'Coursera',
    date: 'Mar 31, 2026',
    category: 'CS & Java',
    subject: 'Computer Architecture & Systems Fundamentals',
    credentialId: 'CXSYHEBJW99P',
    verifyUrl: 'https://coursera.org/verify/CXSYHEBJW99P',
    pdfUrl: '/certificates/computing-systems-bits-pilani.pdf',
    thumbUrl: '/certificates/thumbs/computing-systems-bits-pilani.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'ai-skills-passport',
    title: 'AI Skills Passport',
    issuer: 'EY & Microsoft',
    date: '2026',
    category: 'AI & Data',
    subject: 'AI Literacy, Technology & Employability',
    pdfUrl: '/certificates/ai-skills-passport-ey-microsoft.pdf',
    thumbUrl: '/certificates/thumbs/ai-skills-passport-ey-microsoft.webp',
    aspectClass: 'aspect-[1000/707]',
  },
  {
    id: 'github-copilot-microsoft',
    title: 'Developing with GitHub Copilot and VS Code',
    issuer: 'Microsoft',
    platform: 'Coursera',
    date: 'Nov 10, 2026',
    category: 'AI & Data',
    subject: 'AI-Assisted Software Engineering Workflows',
    credentialId: '1RUGLGFVCCDU',
    verifyUrl: 'https://coursera.org/verify/1RUGLGFVCCDU',
    pdfUrl: '/certificates/github-copilot-microsoft.pdf',
    thumbUrl: '/certificates/thumbs/github-copilot-microsoft.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'data-wrangling-dypiu',
    title: 'Data Wrangling and Preprocessing',
    issuer: 'DYPIU, Akurdi',
    platform: 'Coursera',
    date: 'Nov 8, 2026',
    category: 'AI & Data',
    subject: 'Data Cleaning, Transformation & Pipelines',
    credentialId: 'B9I7JDP2VOVX',
    verifyUrl: 'https://coursera.org/verify/B9I7JDP2VOVX',
    pdfUrl: '/certificates/data-wrangling-dypiu.pdf',
    thumbUrl: '/certificates/thumbs/data-wrangling-dypiu.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'rdbms-dypiu',
    title: 'Relational Database Management System',
    issuer: 'DYPIU, Akurdi',
    platform: 'Coursera',
    date: 'Nov 8, 2026',
    category: 'Database',
    subject: 'Relational Modeling, Normalization & SQL',
    credentialId: '5VEMJORLPATA',
    verifyUrl: 'https://coursera.org/verify/5VEMJORLPATA',
    pdfUrl: '/certificates/rdbms-dypiu.pdf',
    thumbUrl: '/certificates/thumbs/rdbms-dypiu.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'software-testing-microsoft',
    title: 'Software Testing Fundamentals and Methodologies',
    issuer: 'Microsoft',
    platform: 'Coursera',
    date: 'Nov 10, 2026',
    category: 'Testing & QA',
    subject: 'Testing Lifecycle, Verification & QA Practices',
    credentialId: 'D5H3CSCC6WRO',
    verifyUrl: 'https://coursera.org/verify/D5H3CSCC6WRO',
    pdfUrl: '/certificates/software-testing-microsoft.pdf',
    thumbUrl: '/certificates/thumbs/software-testing-microsoft.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'practical-testing-board-infinity',
    title: 'Practical Software Testing',
    issuer: 'Board Infinity',
    platform: 'Coursera',
    date: 'Nov 11, 2026',
    category: 'Testing & QA',
    subject: 'Test Case Execution & Defect Tracking',
    credentialId: 'Z7QCANZ9SAXW',
    verifyUrl: 'https://coursera.org/verify/Z7QCANZ9SAXW',
    pdfUrl: '/certificates/practical-testing-board-infinity.pdf',
    thumbUrl: '/certificates/thumbs/practical-testing-board-infinity.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'automation-testing-board-infinity',
    title: 'Automation and Modern Testing Tools',
    issuer: 'Board Infinity',
    platform: 'Coursera',
    date: 'Nov 10, 2026',
    category: 'Testing & QA',
    subject: 'Automated Test Suites & Tooling',
    credentialId: 'SW7A3IFKWWTM',
    verifyUrl: 'https://coursera.org/verify/SW7A3IFKWWTM',
    pdfUrl: '/certificates/automation-testing-board-infinity.pdf',
    thumbUrl: '/certificates/thumbs/automation-testing-board-infinity.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'intro-sqa-board-infinity',
    title: 'Introduction to Software Quality Assurance',
    issuer: 'Board Infinity',
    platform: 'Coursera',
    date: 'Nov 10, 2026',
    category: 'Testing & QA',
    subject: 'Quality Standards & Engineering Assurance',
    credentialId: 'QUX4VTR75S7U',
    verifyUrl: 'https://coursera.org/verify/QUX4VTR75S7U',
    pdfUrl: '/certificates/intro-sqa-board-infinity.pdf',
    thumbUrl: '/certificates/thumbs/intro-sqa-board-infinity.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'advanced-quality-capstone-board-infinity',
    title: 'Advanced Quality and Capstone Project',
    issuer: 'Board Infinity',
    platform: 'Coursera',
    date: 'Nov 10, 2026',
    category: 'Testing & QA',
    subject: 'Applied QA Strategy & Capstone Evaluation',
    credentialId: 'XD0P5C92MLGH',
    verifyUrl: 'https://coursera.org/verify/XD0P5C92MLGH',
    pdfUrl: '/certificates/advanced-quality-capstone-board-infinity.pdf',
    thumbUrl: '/certificates/thumbs/advanced-quality-capstone-board-infinity.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'ethics-culture-uiuc',
    title: 'Ethics, Culture, and Global Perspectives',
    issuer: 'University of Illinois Urbana-Champaign',
    platform: 'Coursera',
    date: 'Feb 4, 2026',
    category: 'Community',
    subject: 'Engineering Ethics & Global Context',
    credentialId: 'BEMZ3LSRWUIT',
    verifyUrl: 'https://coursera.org/verify/BEMZ3LSRWUIT',
    pdfUrl: '/certificates/ethics-culture-uiuc.pdf',
    thumbUrl: '/certificates/thumbs/ethics-culture-uiuc.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'tech-for-need-dypiu',
    title: 'Professional Career Building Session',
    issuer: 'Tech for Need Club, DYPIU',
    date: 'Feb 21, 2026',
    category: 'Community',
    subject: 'Certificate of Participation · Career Development',
    pdfUrl: '/certificates/tech-for-need-dypiu.pdf',
    thumbUrl: '/certificates/thumbs/tech-for-need-dypiu.webp',
    aspectClass: 'aspect-[1000/707]',
  },
];

export const RESUMES = {
  en: {
    id: 'en' as const,
    label: 'English (A4)',
    subtitle: 'ATS-friendly Software Engineering Resume',
    pdfUrl: '/resume/Rudra_Chaudhari_Resume.pdf',
    thumbUrl: '/resume/Rudra_Chaudhari_Resume.webp',
    downloadName: 'Rudra_Chaudhari_Resume.pdf',
  },
  jp: {
    id: 'jp' as const,
    label: '日本語 (JP)',
    subtitle: '日本企業応募用 技術レジュメ',
    pdfUrl: '/resume/Rudra_Chaudhari_Resume_JP.pdf',
    thumbUrl: '/resume/Rudra_Chaudhari_Resume_JP.webp',
    downloadName: 'Rudra_Chaudhari_Resume_JP.pdf',
  },
};

export const NAV_LINKS = [
  { index: '01', label: 'Work', href: '#work' },
  { index: '02', label: 'About', href: '#about' },
  { index: '03', label: 'Skills', href: '#skills' },
  { index: '04', label: 'Certificates', href: '#certificates' },
  { index: '05', label: 'Resume', href: '#resume' },
  { index: '06', label: 'Contact', href: '#contact' },
];
