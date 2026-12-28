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
  items: string[];
}

export const PROFILE = {
  name: 'Rudra Chaudhari',
  fullName: 'Rudra Vijay Chaudhari',
  role: 'CSE Undergraduate & Software Developer',
  location: 'Pune, India',
  timezone: 'Asia/Kolkata',
  university: 'D Y Patil International University, Pune',
  degree: 'B.Tech — Computer Science & Engineering',
  year: '2nd Year',
  email: 'rudravchaudhari167@gmail.com',
  phone: '+91 8788738105',
  phoneHref: 'tel:+918788738105',
  github: 'https://github.com/rudravchaudhari167',
  githubHandle: 'github.com/rudravchaudhari167',
  linkedin: 'https://www.linkedin.com/in/rudra-chaudhari-388592311/',
  linkedinHandle: 'linkedin.com/in/rudra-chaudhari-388592311',
  leetcode: 'https://leetcode.com/u/Rudra_Chaudhari167/',
  leetcodeHandle: 'leetcode.com/u/Rudra_Chaudhari167',
  availability: 'Open to Internships',
  heroSummary: 'Java · Spring Boot · DSA · AI-enabled web apps.',
  aboutParagraphs: [
    '2nd-year B.Tech CSE student at DYPIU Pune focused on backend engineering, algorithms, and clean full-stack systems.',
    'Building real tools with Java 21, Spring Boot, MySQL, React, and AI workflows — backed by consistent LeetCode practice.',
  ],
};

export const HERO_STATS = [
  { value: '+04', label: 'Projects' },
  { value: '+14', label: 'Certificates' },
  { value: '+45', label: 'LeetCode' },
  { value: 'Java 21', label: 'Core Stack' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'spendl',
    index: '01',
    title: 'Spendl',
    subtitle: 'Finance & AI Insights Tracker',
    year: '2026',
    category: 'Full-Stack · AI',
    summary: 'Personal finance app pairing Spring Boot 4 + MySQL with Spring AI insights and a React 19 dashboard.',
    problem: 'Students lack clear visibility into their safe daily spend after reserves and bills.',
    architecture: '23 REST endpoints in Java 21 / Spring Boot 4 + Spring AI 2.0 + MySQL, with BigDecimal math and JUnit 5 tests.',
    image: '/projects/spendl.webp',
    imageAlt: 'Spendl dashboard showing balance metrics, spending overview chart, Student Survival Mode, and AI Insights panel',
    imageSurface: '#F5EFE7',
    githubUrl: 'https://github.com/rudravchaudhari167/ExpensesTracker',
    metrics: [
      { label: 'APIs', value: '23' },
      { label: 'Backend', value: 'Java 21' },
      { label: 'AI', value: 'Spring AI' },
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
      'Full transaction & allowance cycle REST APIs with global error handling',
      'Spring AI health scores, anomaly alerts, and budget advice',
      'DB-grounded financial assistant chatbot with offline fallback',
      'Student Survival Mode with daily safe-spend & 7-day charts',
    ],
    featured: true,
  },
  {
    id: 'examia',
    index: '02',
    title: 'Examia',
    subtitle: 'Exam Timetable Generator',
    year: '2026',
    category: 'Algorithms · Java',
    summary: 'Conflict-free exam scheduler using Welsh-Powell graph coloring and recursive backtracking DFS.',
    problem: 'Manual exam scheduling across shared divisions causes overlapping papers and wasted rooms.',
    architecture: 'Multithreaded Java 21 HTTP server, custom JSON parser, SQLite DB, Swing GUI, and React 18 graph viewer.',
    image: '/projects/examia.webp',
    imageAlt: 'Examia academic timetable dashboard showing stored subjects, divisions, classrooms, and generate timetable action',
    imageSurface: '#F3ECEE',
    githubUrl: 'https://github.com/rudravchaudhari167/Examia',
    metrics: [
      { label: 'Greedy', value: 'O(V log V + E)' },
      { label: 'Exact', value: 'Backtracking' },
      { label: 'UI', value: 'Web + Swing' },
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
      'Conflict graph linking subjects sharing enrolled divisions',
      'Welsh-Powell greedy coloring & exact backtracking DFS solvers',
      'Best-Fit Decreasing multi-classroom slot allocator',
      'Dual UI: React 18 SVG conflict graph + Java Swing desktop app',
    ],
    featured: true,
  },
  {
    id: 'freecanvas',
    index: '03',
    title: 'FreeCanvas',
    subtitle: 'Offline Drawing Workspace',
    year: '2026',
    category: 'Frontend · Canvas',
    summary: 'Local-first Fabric.js v7 drawing app with 34 shapes, IndexedDB storage, and 1x–3x export.',
    problem: 'Sketch tools often require accounts or lag with layers and touch gestures on mobile.',
    architecture: 'React 19 + TypeScript + Fabric.js v7 with zero backend — everything saves in IndexedDB.',
    image: '/projects/freecanvas.webp',
    imageAlt: 'FreeCanvas minimal drawing workspace with floating left tool dock, right color properties inspector, and bottom zoom controls',
    imageSurface: '#ECEAE3',
    githubUrl: 'https://github.com/rudravchaudhari167/FreeCanvas',
    metrics: [
      { label: 'Shapes', value: '34' },
      { label: 'Templates', value: '11' },
      { label: 'Export', value: '1x–3x' },
    ],
    stack: ['React 19', 'TypeScript', 'Fabric.js v7', 'IndexedDB', 'Vite', 'Canvas API'],
    features: [
      'Pen, pencil, highlighter, eraser, lines, and sticky notes',
      '34 shapes with live color, stroke, and opacity editing',
      '100% offline IndexedDB autosave with project gallery',
      'Mobile touch handles + lossless 1x/2x/3x PNG/JPEG export',
    ],
    featured: true,
  },
  {
    id: 'frost',
    index: '04',
    title: 'FROST',
    subtitle: '3D Winter Atelier',
    year: '2026',
    category: 'Creative Dev · 3D',
    summary: 'Interactive Three.js snow globe studio with 7 mini-apps, procedural audio, and URL sharing.',
    problem: 'Delivering rich interactive 3D and audio on mobile without heavy external media files.',
    architecture: 'React 18 + Three.js + Framer Motion + procedural Web Audio API with URL-encoded gifts.',
    image: '/projects/frost.webp',
    imageAlt: 'FROST Nordic midnight invitation gate with frosted blue wax seal and serif display typography',
    imageSurface: '#0F1B29',
    githubUrl: 'https://github.com/rudravchaudhari167/FROST',
    metrics: [
      { label: 'Engine', value: 'Three.js' },
      { label: 'Audio', value: 'Web Audio' },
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
      'Drag-to-orbit, tap-to-shake 3D crystal snow globe',
      'Custom globe builder with shareable encoded URLs',
      'Canvas colouring studio with flood-fill & PNG export',
      'Zero-asset synthesized chimes & ambient winter audio',
    ],
    featured: true,
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: '01',
    category: 'Languages',
    items: ['Java 21', 'C', 'TypeScript', 'JavaScript', 'SQL'],
  },
  {
    index: '02',
    category: 'Backend',
    items: ['Spring Boot 4', 'JPA / Hibernate', 'REST APIs', 'Bean Validation', 'Multithreading'],
  },
  {
    index: '03',
    category: 'Frontend',
    items: ['React 18/19', 'Tailwind CSS', 'HTML5 / CSS3', 'Vite', 'Framer Motion', 'Three.js', 'Fabric.js'],
  },
  {
    index: '04',
    category: 'Databases',
    items: ['MySQL', 'SQLite', 'RDBMS', 'IndexedDB'],
  },
  {
    index: '05',
    category: 'Tools & Testing',
    items: ['JUnit 5', 'Mockito', 'Git / GitHub', 'Maven', 'GitHub Copilot', 'IntelliJ', 'VS Code'],
  },
  {
    index: '06',
    category: 'CS Core',
    items: ['DSA', 'Graph Coloring', 'Dynamic Programming', 'OOP', 'Computing Systems'],
  },
  {
    index: '07',
    category: 'AI & Data',
    items: ['Spring AI 2.0', 'LLM APIs', 'Data Wrangling'],
  },
];

export const LEETCODE_STATS = {
  username: 'Rudra_Chaudhari167',
  profileUrl: 'https://leetcode.com/u/Rudra_Chaudhari167/',
  totalSolved: 45,
  easy: 14,
  medium: 30,
  hard: 1,
  topics: ['Arrays', 'Binary Search', 'Hashing', 'Two Pointers', 'DP', 'Sliding Window', 'Matrix', 'Sorting'],
};

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'dsa-bits-pilani',
    title: 'Data Structures and Algorithms',
    issuer: 'BITS Pilani',
    platform: 'Coursera',
    date: 'Nov 6, 2026',
    category: 'CS & Java',
    subject: 'Algorithms & Data Structures',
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
    subject: 'Core Java & OOP',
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
    subject: 'Computer Systems',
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
    subject: 'AI & Technology',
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
    subject: 'AI Dev Workflows',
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
    subject: 'Data Preparation',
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
    subject: 'SQL & Relational Design',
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
    subject: 'Testing & QA',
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
    subject: 'Test Execution',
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
    subject: 'Test Automation',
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
    subject: 'Quality Assurance',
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
    subject: 'QA Capstone',
    credentialId: 'XD0P5C92MLGH',
    verifyUrl: 'https://coursera.org/verify/XD0P5C92MLGH',
    pdfUrl: '/certificates/advanced-quality-capstone-board-infinity.pdf',
    thumbUrl: '/certificates/thumbs/advanced-quality-capstone-board-infinity.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'ethics-culture-uiuc',
    title: 'Ethics, Culture, and Global Perspectives',
    issuer: 'UIUC',
    platform: 'Coursera',
    date: 'Feb 4, 2026',
    category: 'Community',
    subject: 'Ethics & Global Context',
    credentialId: 'BEMZ3LSRWUIT',
    verifyUrl: 'https://coursera.org/verify/BEMZ3LSRWUIT',
    pdfUrl: '/certificates/ethics-culture-uiuc.pdf',
    thumbUrl: '/certificates/thumbs/ethics-culture-uiuc.webp',
    aspectClass: 'aspect-[1000/772]',
  },
  {
    id: 'tech-for-need-dypiu',
    title: 'Professional Career Building Session',
    issuer: 'Tech for Need, DYPIU',
    date: 'Feb 21, 2026',
    category: 'Community',
    subject: 'Participation',
    pdfUrl: '/certificates/tech-for-need-dypiu.pdf',
    thumbUrl: '/certificates/thumbs/tech-for-need-dypiu.webp',
    aspectClass: 'aspect-[1000/707]',
  },
];

export const RESUMES = {
  en: {
    id: 'en' as const,
    label: 'English',
    subtitle: 'Single-page A4 · ATS-ready',
    pdfUrl: '/resume/Rudra_Chaudhari_Resume.pdf',
    thumbUrl: '/resume/Rudra_Chaudhari_Resume.webp',
    downloadName: 'Rudra_Chaudhari_Resume.pdf',
  },
  jp: {
    id: 'jp' as const,
    label: '日本語',
    subtitle: '技術レジュメ · A4',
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
