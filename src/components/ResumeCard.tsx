import { ExternalLink, Github, Linkedin, Mail, Phone, Code2 } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

type ResumeLang = 'en' | 'jp';

interface ResumeCardProps {
  lang: ResumeLang;
}

const CONTENT = {
  en: {
    eyebrow: 'CURRICULUM VITAE',
    subtitle: 'B.Tech Computer Science & Engineering · 2nd Year',
    summaryLabel: 'Summary',
    summary:
      'Second-year B.Tech CSE undergraduate at DYPIU Pune with strong foundations in Java, C, DSA, and relational databases. Builds Spring Boot & MySQL REST APIs, graph-coloring schedulers, and TypeScript/React apps. Seeking SWE and backend internships.',
    skillsLabel: 'Technical Skills',
    skills: [
      { k: 'Languages', v: 'Java, C, JavaScript, TypeScript, SQL' },
      { k: 'Backend & CS', v: 'Spring Boot, JPA, Hibernate, REST APIs, Bean Validation, DSA, OOP, Multithreading' },
      { k: 'Databases', v: 'MySQL, SQLite, RDBMS, IndexedDB' },
      { k: 'Frontend', v: 'React, HTML5, CSS3, Tailwind CSS, Vite, Fabric.js' },
      { k: 'Testing & Tools', v: 'JUnit 5, Mockito, Git, GitHub, Maven, IntelliJ IDEA, VS Code' },
    ],
    educationLabel: 'Education',
    school: 'D Y Patil International University, Pune',
    degree: 'B.Tech in Computer Science & Engineering',
    year: 'Currently Pursuing (2nd Year)',
    problemLabel: 'Problem-Solving',
    leetcodeLine: '45 solved',
    leetcodeSplit: '14 Easy · 30 Medium · 1 Hard',
    topics: 'Arrays · Binary Search · Hash Tables · Two Pointers · Sorting · Matrix · DP · Sliding Window',
    projectsLabel: 'Projects',
    projects: [
      {
        name: 'Spendl',
        role: 'Personal Finance & Allowance Tracker',
        stack: 'Java 21 · Spring Boot · JPA · MySQL · React 19 · JUnit 5',
        bullets: [
          'Built 18 RESTful API endpoints across TransactionController and AllowanceController with Hibernate, Bean Validation, global exception handling, and MySQL.',
          'Designed SurvivalCalculatorService with BigDecimal math for safe daily spend, emergency reserves, and 7-day expenditure diagnostics.',
          'Created a React 19 & Recharts dashboard with live search, filtering, and multi-currency support, backed by JUnit 5 and Mockito tests.',
        ],
      },
      {
        name: 'Examia',
        role: 'Examination Timetable Generator',
        stack: 'Java 21 · HTTP Server · SQLite · Java Swing · React 18',
        bullets: [
          'Modeled subject conflicts as a graph G = (V, E) with Welsh-Powell greedy coloring O(V log V + E) and recursive backtracking DFS.',
          'Built a multithreaded HTTP REST server (cached thread pool), custom JSON parser, thread-safe SQLite layer, and Java Swing desktop GUI.',
          'Implemented TimetablePlanner for multi-classroom slot allocation with a React 18 SVG conflict-graph viewer and benchmark comparison.',
        ],
      },
      {
        name: 'FreeCanvas',
        role: 'Digital Drawing Workspace',
        stack: 'React 19 · TypeScript · Fabric.js v7 · IndexedDB · Vite',
        bullets: [
          'Engineered an offline-first drawing app with Fabric.js v7 featuring 34 shapes, pen, pencil, marker, eraser, sticky notes, and editable text.',
          'Added IndexedDB (freecanvas_db) persistence with debounced autosave, undo/redo history, and 11 reusable templates.',
          'Built responsive mobile quick-controls and 1×/2×/3× PNG and JPEG artwork export.',
        ],
      },
    ],
  },
  jp: {
    eyebrow: '技術レジュメ・職務経歴書',
    subtitle: 'コンピュータサイエンス・工学専攻（2年次）',
    summaryLabel: '技術概要',
    summary:
      'DYPIUプネー校でB.Tech CSEを専攻する2年生。Java（Spring Boot・MySQL）によるRESTful API設計、グラフ彩色アルゴリズムの時間割生成エンジン、TypeScript・React開発、JUnit 5単体テストに従事。SWE・バックエンドのインターンシップを志望。',
    skillsLabel: '技術スキル',
    skills: [
      { k: '言語', v: 'Java、JavaScript、TypeScript、SQL' },
      { k: 'バックエンド・CS', v: 'Spring Boot、JPA、Hibernate、REST API、Bean Validation、DSA、OOP、マルチスレッド' },
      { k: 'データベース', v: 'MySQL、SQLite、RDBMS設計、IndexedDB' },
      { k: 'フロントエンド', v: 'React、HTML5、CSS3、Tailwind CSS、Vite、Fabric.js' },
      { k: 'テスト・ツール', v: 'JUnit 5、Mockito、Git、GitHub、Maven、IntelliJ IDEA、VS Code' },
    ],
    educationLabel: '学歴',
    school: 'D Y Patil International University, Pune',
    degree: 'B.Tech コンピュータサイエンス・工学専攻',
    year: '現在2年次在学中',
    problemLabel: 'アルゴリズム演習',
    leetcodeLine: '計45問解答',
    leetcodeSplit: 'Easy 14 · Medium 30 · Hard 1',
    topics: 'Array · Binary Search · Hash Table · Two Pointers · Sorting · Matrix · DP · Sliding Window',
    projectsLabel: '開発プロジェクト実績',
    projects: [
      {
        name: 'Spendl',
        role: '個人向け家計管理・学生生活費トラッカー',
        stack: 'Java 21 · Spring Boot · JPA · MySQL · React 19 · JUnit 5',
        bullets: [
          'TransactionController / AllowanceController に計18のREST APIを実装。JPA・Bean Validation・共通例外処理・MySQL永続化を構築。',
          'SurvivalCalculatorService にて BigDecimal 演算で残余予算・1日安全支出上限・緊急予備費・7日間レポートを算出。',
          'React 19・Recharts分析ダッシュボードと検索/フィルタ/複数通貨表示を実装し、JUnit 5・Mockitoで単体テストを検証。',
        ],
      },
      {
        name: 'Examia',
        role: '試験時間割自動生成システム',
        stack: 'Java 21 · HTTP Server · SQLite · Java Swing · React 18',
        bullets: [
          '科目競合を無向グラフ G = (V, E) としてモデル化し、Welsh-Powell貪欲法 O(V log V + E) と再帰的バックトラッキングDFSを実装。',
          'マルチスレッドHTTP RESTサーバー、独自JSONパーサー、SQLite永続化層（DatabaseManager）、Java Swing GUIを構築。',
          'TimetablePlanner による複数教室割り当て、SVG競合グラフ可視化・性能比較を備えたReact 18 UIを開発。',
        ],
      },
      {
        name: 'FreeCanvas',
        role: 'オフライン対応デジタル描画ワークスペース',
        stack: 'React 19 · TypeScript · Fabric.js v7 · IndexedDB · Vite',
        bullets: [
          'Fabric.js v7採用の描画アプリ。34種類の図形、ペン/鉛筆/マーカー/消しゴム、付箋、複数フォント対応テキストを実装。',
          'IndexedDB（freecanvas_db）によるローカル永続化、自動保存、Undo/Redo履歴、11種類のテンプレートを構築。',
          'モバイル向け操作バーおよび1×〜3×解像度のPNG/JPEG書き出し機能に対応。',
        ],
      },
    ],
  },
} as const;

export function ResumeCard({ lang }: ResumeCardProps) {
  const c = CONTENT[lang];

  return (
    <article
      aria-label={`Rudra Chaudhari ${lang === 'jp' ? 'Japanese' : 'English'} Resume`}
      className="w-full overflow-hidden rounded-2xl border border-black/10 bg-[#faf9f6] text-[#15161b] shadow-[0_28px_80px_rgba(0,0,0,0.28)] select-text"
    >
      {/* Top identity bar */}
      <header className="flex flex-col gap-1.5 border-b border-black/10 bg-white px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 [@media(max-height:780px)]:py-2">
        <div className="min-w-0">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#64748b]">
            {c.eyebrow}
          </p>
          <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2.5">
            <h3 className="text-[20px] font-semibold leading-tight tracking-[-0.025em] text-[#0f172a] sm:text-[21px]">
              {PROFILE.name}
            </h3>
            <span className="text-[11px] font-medium text-[#475569]">{c.subtitle}</span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#334155]">
          <a
            href={PROFILE.phoneHref}
            className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-[#0f172a]"
          >
            <Phone className="h-3 w-3 shrink-0 text-[#64748b]" />
            {PROFILE.phone}
          </a>
          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-[#0f172a]"
          >
            <Mail className="h-3 w-3 shrink-0 text-[#64748b]" />
            {PROFILE.email}
          </a>
        </div>
      </header>

      {/* Two-column landscape body designed to fit 100% on one screen with large legible text */}
      <div className="grid grid-cols-1 gap-4 px-5 py-4 sm:px-6 lg:grid-cols-12 lg:gap-5 [@media(max-height:780px)]:gap-3 [@media(max-height:780px)]:py-3">
        {/* Left column: Summary, Skills, Education, LeetCode, Links */}
        <div className="flex flex-col gap-3 lg:col-span-5 lg:border-r lg:border-black/8 lg:pr-5 [@media(max-height:780px)]:gap-2">
          <section>
            <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1e2a44]">
              {c.summaryLabel}
            </h4>
            <p className="mt-1 text-[11.5px] leading-[1.44] text-[#334155] [@media(max-height:780px)]:text-[10.75px] [@media(max-height:780px)]:leading-[1.35]">
              {c.summary}
            </p>
          </section>

          <section>
            <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1e2a44]">
              {c.skillsLabel}
            </h4>
            <dl className="mt-1 space-y-1 [@media(max-height:780px)]:space-y-0.5">
              {c.skills.map((s) => (
                <div
                  key={s.k}
                  className="text-[11.25px] leading-[1.38] [@media(max-height:780px)]:text-[10.5px] [@media(max-height:780px)]:leading-[1.3]"
                >
                  <dt className="inline font-semibold text-[#0f172a]">{s.k}: </dt>
                  <dd className="inline text-[#334155]">{s.v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1e2a44]">
              {c.educationLabel}
            </h4>
            <div className="mt-1">
              <p className="text-[11.75px] font-semibold leading-snug text-[#0f172a] [@media(max-height:780px)]:text-[11px]">
                {c.school}
              </p>
              <p className="text-[11.25px] leading-snug text-[#334155] [@media(max-height:780px)]:text-[10.5px]">
                {c.degree}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-[#64748b]">{c.year}</p>
            </div>
          </section>

          <section>
            <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1e2a44]">
              {c.problemLabel}
            </h4>
            <div className="mt-1 rounded-lg border border-black/8 bg-white px-3 py-2 [@media(max-height:780px)]:py-1.5">
              <div className="flex flex-col gap-0.5">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11.5px] font-semibold text-[#0f172a]">
                  <Code2 className="h-3.5 w-3.5 shrink-0 text-[#1e2a44]" />
                  LeetCode · {c.leetcodeLine}
                </span>
                <span className="font-mono text-[10px] text-[#475569]">{c.leetcodeSplit}</span>
              </div>
              <p className="mt-1 text-[10.25px] leading-[1.35] text-[#475569] [@media(max-height:780px)]:mt-0.5 [@media(max-height:780px)]:text-[9.75px]">
                {c.topics}
              </p>
            </div>
          </section>

          <div className="mt-auto flex flex-wrap items-center gap-x-3.5 gap-y-1 border-t border-black/8 pt-2 text-[10.75px] font-medium text-[#1e2a44] [@media(max-height:780px)]:pt-1.5">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <Github className="h-3 w-3" />
              GitHub
              <ExternalLink className="h-2.5 w-2.5 opacity-55" />
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <Linkedin className="h-3 w-3" />
              LinkedIn
              <ExternalLink className="h-2.5 w-2.5 opacity-55" />
            </a>
            <a
              href={PROFILE.leetcode}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <Code2 className="h-3 w-3" />
              LeetCode
              <ExternalLink className="h-2.5 w-2.5 opacity-55" />
            </a>
          </div>
        </div>

        {/* Right column: Projects */}
        <div className="flex flex-col gap-2.5 lg:col-span-7 [@media(max-height:780px)]:gap-2">
          <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1e2a44]">
            {c.projectsLabel}
          </h4>

          <div className="flex flex-col gap-2.5 [@media(max-height:780px)]:gap-2">
            {c.projects.map((p) => (
              <section
                key={p.name}
                className="rounded-xl border border-black/8 bg-white px-3.5 py-2.5 [@media(max-height:780px)]:px-3 [@media(max-height:780px)]:py-1.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <div className="flex flex-wrap items-baseline gap-x-1.5">
                    <h5 className="text-[13px] font-semibold tracking-[-0.01em] text-[#0f172a] [@media(max-height:780px)]:text-[12px]">
                      {p.name}
                    </h5>
                    <span className="text-[11px] text-[#64748b] [@media(max-height:780px)]:text-[10px]">
                      — {p.role}
                    </span>
                  </div>
                </div>
                <p className="mt-0.5 font-mono text-[9.75px] leading-snug text-[#475569] [@media(max-height:780px)]:text-[9.25px]">
                  {p.stack}
                </p>
                <ul className="mt-1.5 space-y-1 text-[11.25px] leading-[1.38] text-[#334155] [@media(max-height:780px)]:mt-1 [@media(max-height:780px)]:space-y-0.5 [@media(max-height:780px)]:text-[10.25px] [@media(max-height:780px)]:leading-[1.3]">
                  {p.bullets.map((b, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-[#1e2a44] [@media(max-height:780px)]:mt-[5px]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
