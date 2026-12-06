// Everything shown on the site lives here. Edit this file to update the portfolio.

const GITHUB_USER = 'shivamKakashi'
const repo = (name: string) => `https://github.com/${GITHUB_USER}/${name}`

export const profile = {
  name: 'Shivam Rai',
  role: 'Full-Stack Developer',
  location: 'Lucknow, India',
  email: 'shivamraiash2@gmail.com',
  github: `https://github.com/${GITHUB_USER}`,
  githubHandle: GITHUB_USER,
  // Add your LinkedIn URL here and a link appears in the header and footer.
  linkedin: '',
  intro:
    'I build web applications end to end: React interfaces, Node.js and Express APIs, PostgreSQL and MongoDB data models, and AI features such as retrieval-augmented chat over documents. I have 2.5+ years of product engineering behind me.',
}

export type Job = {
  company: string
  role: string
  period: string
  summary: string
  points: string[]
  stack: string[]
}

export const experience: Job[] = [
  {
    company: 'HI Labs',
    role: 'Software Developer Mentor',
    period: 'Jul 2026 – Present',
    summary:
      'I design and teach a full-stack curriculum and run structured internship programmes that prepare students for placements.',
    points: [
      'Teach MERN, PostgreSQL, REST API design, authentication, testing, deployment and GenAI',
      'Lead the build of a hiring platform with full API contracts, DBML schemas and 21-day sprint plans',
      'Built a full-stack RAG chatbot for question answering over PDFs',
      'Write interview question banks and evaluation rubrics',
    ],
    stack: ['MERN', 'PostgreSQL', 'Python', 'Flask', 'Gemini API'],
  },
  {
    company: 'Nineleaps',
    role: 'Member of Technical Staff 3',
    period: 'Sep 2022 – Sep 2024',
    summary:
      'I led frontend development of a transaction management product in Angular and built full-stack internal tools on React and Node.js.',
    points: [
      'Built the Angular frontend of a transaction management product, including a dynamic formula builder, with lazy loading and code splitting',
      'Implemented role-based access control across the application',
      'Built an engineering analytics dashboard on the Jira and SonarQube APIs',
      'Delivered a 30% rise in user satisfaction, 25% better transaction accuracy and 20% faster processing',
    ],
    stack: ['Angular', 'TypeScript', 'React', 'Node.js', 'PostgreSQL'],
  },
]

export type Project = {
  title: string
  description: string
  stack: string[]
  code?: string
  demo?: string
  note?: string
  tagline?: string // one short line, used by layout 2
}

// Work done in a job or mentoring role. These have no public repository.
export const featured: Project[] = [
  {
    title: 'AI PDF Chatbot',
    description:
      'Upload a PDF and ask questions about it. Text is split into chunks, ranked with TF-IDF and cosine similarity, and the best passages are sent to Gemini. Answers stream back over server-sent events.',
    stack: ['Python', 'Flask', 'scikit-learn', 'Gemini API', 'SSE'],
    note: 'HI Labs',
    tagline: 'Ask a PDF anything. The answer streams back with its sources.',
  },
  {
    title: 'Hiring Platform',
    description:
      'A job portal in the style of Naukri, designed contract-first: API specifications, DBML database schemas and sprint-ready tickets came before the code.',
    stack: ['MERN', 'PostgreSQL', 'REST'],
    note: 'HI Labs',
    tagline: 'A job portal designed contract-first, from API specs to sprint tickets.',
  },
  {
    title: 'Transaction Management Software',
    description:
      'A large Angular frontend for fund transactions: a console of portfolio metrics, a ledger, and a dynamic formula builder, with role-based access control and code splitting for fast loads.',
    stack: ['Angular', 'TypeScript', 'RBAC'],
    note: 'Nineleaps',
    tagline: 'Formulas built by clicking, with role-based access throughout.',
  },
]

// Public repositories on GitHub. Add `demo` only for a live link that works.
const pages = (name: string) => `https://${GITHUB_USER.toLowerCase()}.github.io/${name}/`

export const openSource: Project[] = [
  {
    title: 'TestBench',
    description:
      'A coding test platform for one Wi-Fi network. Up to 10 candidates write C, C++, Java, Python or JavaScript in the browser, every submission runs in a locked-down Docker sandbox and is graded against hidden tests, and the admin watches each candidate live. An MCP server lets an AI assistant write and verify new questions.',
    stack: ['React', 'Node.js', 'Express', 'Socket.IO', 'Docker', 'MCP'],
    code: repo('TestBench'),
  },
  {
    title: 'Kagedex',
    description:
      'A shadow index of anime and manga. Keep a vault of what you watch with progress and stats, read manga with saved progress, and share a public profile card. A React and Redux app on an API gateway with auth, portfolio and manga microservices over MongoDB, with data from AniList and MangaDex. Members only.',
    stack: ['React', 'Redux Toolkit', 'Node.js', 'Microservices', 'MongoDB', 'GraphQL'],
    demo: 'https://kagedex.vercel.app/',
  },
  {
    title: 'SplitWatt',
    description:
      'Splits one electricity bill fairly between the tenants on each floor. Upload the UPPCL or MVVNL PDF, enter each floor’s meter units, and every tenant gets a private link to their share, with taxes split by the rooms in use. An Express API on Netlify Functions reads the PDF with Gemini, Groq or Claude and stores bills in MongoDB.',
    stack: ['React', 'Express', 'MongoDB', 'Gemini', 'Claude'],
    code: repo('electricity-bill-splitter'),
    demo: 'https://electricity-bill-splitter.netlify.app/',
  },
  {
    title: 'JobTrail',
    description: 'A job application tracker with routed pages, Redux Toolkit state and Zod-validated forms.',
    stack: ['React', 'Redux Toolkit', 'MUI', 'Zod'],
    code: repo('JobTrail'),
  },
  {
    title: 'ChatMasti',
    description: 'Real-time chat with Firebase authentication and Firestore-backed messages.',
    stack: ['React', 'Firebase'],
    code: repo('ChatMasti'),
    demo: pages('ChatMasti'),
  },
  {
    title: 'TravelGuru',
    description:
      'Search a city or move the map to see the top-rated restaurants, hotels and attractions in view, with real TripAdvisor ratings and reviews. The API key stays on a Cloudflare Worker proxy.',
    stack: ['React', 'Material UI', 'Google Maps', 'Cloudflare Workers'],
    code: repo('travelGuru'),
    demo: pages('travelGuru'),
  },
]

// Apps you can see running, in the "See them running" section.
// `shots` live in public/showcase. `embed` means the live site can load inside an iframe.
// An app with no live site gives `code` instead of `url`, and `where` for the address bar.
export type Demo = {
  title: string
  url?: string
  code?: string
  where?: string
  blurb: string
  shots: { src: string; alt: string }[]
  embed?: boolean
  note?: string
}

export const showcase: Demo[] = [
  {
    title: 'TestBench',
    code: repo('TestBench'),
    where: 'localhost:3000 · on your own Wi-Fi',
    blurb: 'Coding tests graded in a Docker sandbox, watched live.',
    shots: [
      { src: 'testbench-1.webp', alt: 'Candidate workspace: the Two Sum problem on the left, a Python solution in the editor and both sample tests passing' },
      { src: 'testbench-2.webp', alt: 'Admin live monitor with the session code, three candidates and their scores, and one candidate’s code with a failed hidden test' },
      { src: 'testbench-3.webp', alt: 'Admin question editor with a function-style problem and public and hidden test cases' },
    ],
    note: 'Runs on a local network, so there is no public demo.',
  },
  {
    title: 'TravelGuru',
    url: pages('travelGuru'),
    blurb: 'Restaurants, hotels and attractions on a live Google Map.',
    shots: [
      { src: 'travelguru-1.webp', alt: 'TravelGuru map of Lucknow with top-rated restaurants pinned and listed beside it' },
      { src: 'travelguru-2.webp', alt: 'TravelGuru landing page with a city search and an illustrated map' },
    ],
    embed: true,
  },
  {
    title: 'Kagedex',
    url: 'https://kagedex.vercel.app/',
    blurb: 'An anime vault with watch stats, plus manga search and reading.',
    shots: [
      { src: 'kagedex-1.webp', alt: 'Kagedex home page with a pixel-art logo, anime search and a row of trending anime' },
      { src: 'kagedex-2.webp', alt: 'A member’s vault dashboard: total watch time, episodes, ratings, hours by genre and most watched' },
      { src: 'kagedex-3.webp', alt: 'Manga search for One Piece, with results from MangaDex and filters for the other sources' },
      { src: 'kagedex-4.webp', alt: 'A manga series page with tags, reading progress, a Start reading button and the chapter list' },
    ],
    embed: true,
    note: 'The vault and manga reader are for members only.',
  },
  {
    title: 'SplitWatt',
    url: 'https://electricity-bill-splitter.netlify.app/',
    blurb: 'One electricity bill, split fairly floor by floor.',
    shots: [
      { src: 'bill-1.webp', alt: 'SplitWatt home page: split the electricity bill fairly, floor by floor, with a house showing each floor’s share' },
      { src: 'bill-2.webp', alt: 'SplitWatt demo bill where tapping a room marks it empty and each floor’s share updates' },
    ],
    embed: true,
  },
  {
    title: 'Transaction Management',
    where: 'Client project · shown with mock data',
    blurb: 'Fund transactions, a ledger and a formula builder.',
    shots: [
      { src: 'txn-1.webp', alt: 'Tx Console: a fund expanded into its investments with invested capital, realized value, fair value and MOIC' },
      { src: 'txn-2.webp', alt: 'Formula builder editing MOIC as (Total Realized Value + Fair Value) / Total Invested Capital' },
      { src: 'txn-3.webp', alt: 'Ledger of 204 transactions with IDs, dates, types, owner and investment entities' },
      { src: 'txn-4.webp', alt: 'Transaction type definitions such as Initial Investment, Distribution and Management Fee' },
    ],
    note: 'Built at Nineleaps. Shown with mock data.',
  },
]

export const skills: { group: string; items: string[] }[] = [
  { group: 'Frontend', items: ['React', 'TypeScript', 'JavaScript', 'Redux', 'Angular', 'NgRx', 'HTML', 'CSS'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'REST APIs', 'Python', 'Flask'] },
  { group: 'Data & AI', items: ['PostgreSQL', 'MongoDB', 'RAG', 'scikit-learn', 'Gemini API'] },
  { group: 'Tooling', items: ['Git', 'Postman', 'Swagger', 'SonarQube', 'Vercel', 'Netlify', 'Firebase'] },
]

export const education = {
  degree: 'B.Tech, Electrical Engineering',
  school: 'Babasaheb Bhimrao Ambedkar University, Lucknow',
  year: '2022',
}

export const awards = [
  { title: 'Rising Star Award', from: 'Nineleaps', year: '2022' },
  { title: 'Certificate of Appreciation', from: 'Nineleaps', year: '2024' },
]

export const faq = [
  {
    q: 'What are you working on right now?',
    a: 'Since July 2026 I have been a Software Developer Mentor at HI Labs. I teach full-stack development and GenAI, and I lead the build of a hiring platform and a RAG chatbot for PDFs.',
  },
  {
    q: 'What is your main stack?',
    a: 'React, TypeScript and Redux on the frontend. Node.js, Express, PostgreSQL and MongoDB on the backend. Python and Flask, with scikit-learn and the Gemini API, for AI features.',
  },
  {
    q: 'Are you open to new roles?',
    a: 'Yes. I am open to full-stack developer roles and to interesting collaborations. Email is the quickest way to reach me.',
  },
  {
    q: 'Where did you study?',
    a: 'I have a B.Tech in Electrical Engineering from Babasaheb Bhimrao Ambedkar University, Lucknow (2022). At Nineleaps I received the Rising Star Award (2022) and a Certificate of Appreciation (2024).',
  },
]
