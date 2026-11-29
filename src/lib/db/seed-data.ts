import type {
  AutomationSource,
  Board,
  MockTest,
  PostInput,
} from "../types";

export const SEED_BOARDS: Array<Omit<Board, "id" | "postCount">> = [
  {
    slug: "jkssb",
    name: "J&K Services Selection Board",
    shortName: "JKSSB",
    description:
      "Class-IV / MTS, Patwari, Junior Assistant, Finance Accounts Assistant, Police Constable, SI, Junior Engineer & Departmental Recruitment.",
    officialUrl: "https://jkssb.nic.in/",
    accentColor: "#1769ff",
    iconName: "Building2",
    sortOrder: 1,
  },
  {
    slug: "jkbopee",
    name: "J&K Board of Professional Entrance Examinations",
    shortName: "JKBOPEE",
    description:
      "JKCET Engineering, B.Sc. Nursing / Paramedical, NEET UG & PG J&K Counselling, AYUSH, B.Ed, Polytechnic & DNB Admissions.",
    officialUrl: "https://www.jkbopee.gov.in/",
    accentColor: "#0ea5e9",
    iconName: "Stethoscope",
    sortOrder: 2,
  },
  {
    slug: "jkpsc",
    name: "J&K Public Service Commission (JKAS / Gazetted)",
    shortName: "JKPSC / JKAS",
    description:
      "J&K Combined Competitive Examination (JKAS), Judicial Services (KCSJ), Assistant Professor, Medical Officer, AE & Gazetted Posts.",
    officialUrl: "https://jkpsc.nic.in/",
    accentColor: "#6366f1",
    iconName: "Award",
    sortOrder: 3,
  },
  {
    slug: "jk-high-court",
    name: "High Court of Jammu & Kashmir and Ladakh",
    shortName: "J&K High Court",
    description:
      "Junior Assistant, Steno-Typist, Reader, Civil Judge (Munsiff), System Assistant, Driver & District Judiciary Recruitment.",
    officialUrl: "https://jkhighcourt.nic.in/",
    accentColor: "#0d9488",
    iconName: "Scale",
    sortOrder: 4,
  },
  {
    slug: "jk-universities",
    name: "J&K Universities & SKUAST Admissions",
    shortName: "Universities & SKUAST",
    description:
      "University of Kashmir, University of Jammu, SKUAST-Kashmir, SKUAST-Jammu & Cluster Universities UG/PG/PhD Notifications & Syllabi.",
    officialUrl: "https://www.kashmiruniversity.net/",
    accentColor: "#8b5cf6",
    iconName: "GraduationCap",
    sortOrder: 5,
  },
  {
    slug: "jk-bank-others",
    name: "J&K Bank, JK Police & Central UT Exams",
    shortName: "J&K Bank & Others",
    description:
      "J&K Bank PO & Banking Associate, NHM J&K, JK Police Special Recruitment, SSC & UPSC Regional Guidance for J&K Aspirants.",
    officialUrl: "https://www.jkbank.com/",
    accentColor: "#f59e0b",
    iconName: "Briefcase",
    sortOrder: 6,
  },
];

export const SEED_AUTOMATION_SOURCES: Array<
  Omit<AutomationSource, "id" | "boardId" | "boardShortName" | "lastCheckedAt" | "lastStatus" | "lastError" | "itemsFoundCount"> & {
    boardSlug: string;
  }
> = [
  {
    key: "jkssb-whatsnew",
    name: "JKSSB Official What's New & Notifications",
    boardSlug: "jkssb",
    url: "https://jkssb.nic.in/WhatsNew.html",
    scraperType: "jkssb_whatsnew",
    defaultPostType: "notification",
    enabled: true,
  },
  {
    key: "jkssb-syllabus",
    name: "JKSSB Official Syllabus Portal",
    boardSlug: "jkssb",
    url: "https://jkssb.nic.in/Syllabus.html",
    scraperType: "jkssb_syllabus",
    defaultPostType: "syllabus",
    enabled: true,
  },
  {
    key: "jkbopee-notices",
    name: "JKBOPEE Latest Notifications & Counselling",
    boardSlug: "jkbopee",
    url: "https://www.jkbopee.gov.in/",
    scraperType: "jkbopee_home",
    defaultPostType: "notification",
    enabled: true,
  },
  {
    key: "jkpsc-notices",
    name: "JKPSC / JKAS Notifications & Marks Cards",
    boardSlug: "jkpsc",
    url: "https://jkpsc.nic.in/",
    scraperType: "jkpsc_home",
    defaultPostType: "notification",
    enabled: true,
  },
  {
    key: "jkhighcourt-notices",
    name: "J&K High Court Recruitment & Notices",
    boardSlug: "jk-high-court",
    url: "https://jkhighcourt.nic.in/",
    scraperType: "jkhighcourt_home",
    defaultPostType: "notification",
    enabled: true,
  },
  {
    key: "kashmir-univ",
    name: "University of Kashmir Notifications Feed",
    boardSlug: "jk-universities",
    url: "https://www.kashmiruniversity.net/_Include/MultiPurposeAJAXFunctions.ashx?operation=GetNotificationList",
    scraperType: "kashmir_univ_ajax",
    defaultPostType: "notification",
    enabled: true,
  },
  {
    key: "jammu-univ",
    name: "University of Jammu Announcements",
    boardSlug: "jk-universities",
    url: "https://www.jammuuniversity.ac.in/university/Notifications",
    scraperType: "jammu_univ",
    defaultPostType: "notification",
    enabled: true,
  },
  {
    key: "skuast-jammu",
    name: "SKUAST-Jammu Admission & Recruitment Notices",
    boardSlug: "jk-universities",
    url: "https://skuastjammu.ac.in/newsite/Admission-notices.php",
    scraperType: "skuast_jammu",
    defaultPostType: "notification",
    enabled: true,
  },
];

export interface SeedPostEntry extends Omit<PostInput, "boardId"> {
  boardSlug: string;
  seedPdf?: {
    fileName: string;
    title: string;
    lines: string[];
    kind: "official_pdf" | "syllabus_pdf" | "study_notes" | "pyq_paper" | "admit_card" | "other";
  };
}

export const SEED_POSTS: SeedPostEntry[] = [
  {
    boardSlug: "jkssb",
    slug: "jkssb-class-iv-mts-notification-09-of-2026-2863-posts",
    title: "JKSSB Class IV / MTS Recruitment 2026 (Notification No. 09 of 2026): 2,863 Posts, Extended Dates & Official PDF",
    subtitle: "Last date extended up to 4 December 2026 for Multi-Tasking Staff & Sanitation Workers across UT, Divisional & District Cadres.",
    excerpt: "Complete guide to JKSSB Notification No. 09 of 2026 covering 2,863 MTS and Sanitation Worker posts, updated application deadline (4 Dec 2026), category-wise fee, age limit, domicile criteria, and direct PDF download.",
    type: "notification",
    category: "Recruitment & MTS",
    status: "published",
    examStatus: "extended",
    isFeatured: true,
    advtNumber: "Notification No. 09 of 2026",
    vacancies: "2,863 Posts",
    qualification: "Minimum Matric (10th) / Maximum 10+2 (as per UT rules)",
    ageLimit: "18–40 yrs (OM), 43 yrs (SC/ST/RBA/EWS/ALC/OBC), 42 yrs (PwD)",
    applicationFee: "₹550 (General/OBC) · ₹450 (SC/ST/EWS/PwD)",
    salary: "Pay Level SL-1 (₹14,800 – ₹47,100)",
    lastDate: "2026-12-04T23:59:00+05:30",
    examDate: "2027-02-15T10:00:00+05:30",
    officialUrl: "https://jkssb.nic.in/WhatsNew.html",
    applyUrl: "https://jkssb.nic.in/",
    coverImage: "/images/covers/jkssb-cover.svg",
    galleryImages: [
      {
        url: "/images/covers/jkssb-cover.svg",
        alt: "JKSSB Notification 09 of 2026 summary banner",
        caption: "JKSSB Class-IV / MTS Notification 09 of 2026 Official Summary",
      },
    ],
    keyDates: [
      { label: "Notification Release", date: "14 Nov 2026", note: "Advt No. 09 of 2026" },
      { label: "Extended Last Date", date: "4 Dec 2026", note: "Official Extension Notice Dt. 27 Nov 2026" },
      { label: "Edit / Correction Window", date: "7 Dec – 10 Dec 2026", note: "Expected 3-day window" },
      { label: "Tentative OMR Written Exam", date: "February 2027", note: "100 MCQs · 2 Hours · -0.25 negative" },
    ],
    tables: [
      {
        title: "Vacancy & Qualification Snapshot",
        columns: ["Post Name", "Cadre", "Qualification", "Pay Level"],
        rows: [
          ["Multi-Tasking Staff (MTS / Orderly / Peon)", "UT / Divisional / District", "Matric (10th Pass) — Max 10+2", "SL-1 (₹14,800–₹47,100)"],
          ["Sanitation Worker / Safaiwala", "District Cadre", "Matriculation / Prescribed Literacy", "SL-1 (₹14,800–₹47,100)"],
          ["Chowkidar / Helper", "Divisional & District", "10th Pass from Recognized Board", "SL-1 (₹14,800–₹47,100)"],
        ],
      },
      {
        title: "Category-wise Age Limit & Application Fee",
        columns: ["Category", "Upper Age Limit (as on 01-01-2026)", "Application Fee"],
        rows: [
          ["Open Merit (OM)", "40 Years", "₹550"],
          ["SC / ST / RBA / ALC-IB / EWS / OBC", "43 Years", "₹450 (SC/ST/EWS) / ₹550 (others per notice)"],
          ["Physically Challenged (PwBD)", "42 Years", "₹450"],
          ["Ex-Servicemen", "48 Years", "₹550"],
        ],
      },
    ],
    syllabusSections: [],
    faqs: [
      {
        question: "What is the extended last date for JKSSB Notification 09 of 2026?",
        answer: "JKSSB issued an extension notice on 27 November 2026 extending the online application deadline up to 4 December 2026.",
      },
      {
        question: "Are graduates eligible for Class-IV / MTS posts under JKSSB?",
        answer: "Eligibility follows the exact minimum and maximum qualification clause specified in the official advertisement (Matriculation minimum, check maximum cap before applying).",
      },
      {
        question: "Is there negative marking in the JKSSB Class IV written test?",
        answer: "Yes, JKSSB deducts 0.25 marks (one-fourth) for each incorrect MCQ response.",
      },
    ],
    tags: ["JKSSB Notification 09 of 2026", "Class IV MTS", "J&K Jobs 2026", "Extension Notice"],
    authorName: "JKExamHub Recruitment Desk",
    seoTitle: "JKSSB Class IV Notification 09 of 2026 (2,863 Posts) – Extended Last Date, Eligibility & PDF",
    seoDescription: "Apply for JKSSB Class IV / MTS Notification No. 09 of 2026 (2,863 vacancies). Last date extended to 4 Dec 2026. Download official extension PDF, vacancy breakup, fee & syllabus.",
    seoKeywords: "JKSSB Notification 09 of 2026, JKSSB Class IV last date extended, JKSSB MTS 2863 posts",
    contentHtml: `<p>The <strong>Jammu and Kashmir Services Selection Board (JKSSB)</strong> has formally extended the deadline for submission of online application forms under <strong>Advertisement Notification No. 09 of 2026</strong> covering <strong>2,863 Multi-Tasking Staff (MTS), Orderly, Chowkidar, and Sanitation Worker</strong> posts across UT, Divisional, and District cadres.</p>
<h2>What Changed in the Extension Notice</h2>
<p>Per the official press notice issued on <strong>27 November 2026</strong>, candidates who could not finalize fee payment or domicile document uploads now have until <strong>4 December 2026 (11:59 PM)</strong> to submit their application on the JKSSB portal.</p>
<h2>Selection Process & Exam Scheme</h2>
<p>Selection is purely merit-based through an <strong>OMR-based objective written examination</strong> comprising <strong>100 Multiple Choice Questions</strong> across Basic Mathematics, Reasoning, Basic English, and General Awareness (with special reference to J&amp;K UT). There is a <strong>0.25 negative mark</strong> per wrong answer.</p>
<h2>How to Apply Safely Before Deadline</h2>
<ol>
  <li>Log in via One-Time Registration (OTR) on <code>jkssb.nic.in</code> and verify your J&amp;K Domicile Certificate number.</li>
  <li>Select your preferred District/Divisional item numbers carefully—preference lock cannot be altered post-deadline.</li>
  <li>Upload a clear white-background passport photograph and signature, complete fee payment, and save the printed fee-receipt PDF.</li>
</ol>`,
    seedPdf: {
      fileName: "jkssb-notification-09-2026-extension.pdf",
      title: "JKSSB Notification 09 of 2026 - Official Summary & Extension Notice",
      kind: "official_pdf",
      lines: [
        "Board: Jammu and Kashmir Services Selection Board (JKSSB)",
        "Advertisement: Notification No. 09 of 2026",
        "Total Vacancies: 2,863 MTS & Sanitation Worker Posts",
        "Extended Last Date: 04 December 2026 (11:59 PM)",
        "Minimum Qualification: Matriculation (10th Pass)",
        "Exam Scheme: 100 MCQs | 2 Hours | -0.25 Negative Marking",
        "Sections: Mathematics (20), Reasoning (20), English (20), General Awareness & J&K GK (40)",
        "Verify exact item numbers on https://jkssb.nic.in/WhatsNew.html",
      ],
    },
  },
  {
    boardSlug: "jkssb",
    slug: "jkssb-patwari-syllabus-2026-pdf-exam-pattern",
    title: "JKSSB Patwari Syllabus 2026 & Exam Pattern: Complete Topic Checklist + PDF",
    subtitle: "Working Knowledge of Urdu (Descriptive) + 120-Mark Objective Written Test breakdown with interactive topic progress tracker.",
    excerpt: "Download the complete JKSSB Patwari Syllabus 2026 PDF. Includes Urdu qualification criteria, J&K GK, English, Reasoning, Computer marks weightage, and interactive checklist.",
    type: "syllabus",
    category: "Administration & Revenue",
    status: "published",
    examStatus: "active",
    isFeatured: true,
    advtNumber: "Revenue Dept Syllabus",
    vacancies: "142+ Revenue Posts",
    qualification: "Graduation with Knowledge of Urdu",
    ageLimit: "18–40 Years (OM)",
    applicationFee: "₹500 / ₹400",
    salary: "Level-4 (₹25,500 – ₹81,100)",
    lastDate: null,
    examDate: null,
    officialUrl: "https://jkssb.nic.in/Syllabus.html",
    applyUrl: "https://jkssb.nic.in/",
    coverImage: "/images/covers/jkssb-cover.svg",
    keyDates: [],
    tables: [
      {
        title: "JKSSB Patwari Written Exam Pattern (Objective + Urdu)",
        columns: ["Stage / Section", "Questions / Marks", "Duration", "Qualifying / Negative"],
        rows: [
          ["Part I: General Knowledge & Current Affairs (with J&K Special Ref)", "36 Marks", "2 Hours Total", "-0.25 per wrong answer"],
          ["Part II: General English", "24 Marks", "Combined Paper", "-0.25 per wrong answer"],
          ["Part III: Knowledge of Computers", "18 Marks", "Combined Paper", "-0.25 per wrong answer"],
          ["Part IV: General Intelligence & Reasoning", "24 Marks", "Combined Paper", "-0.25 per wrong answer"],
          ["Part V: Urdu Language (Reading & Writing Descriptive)", "50 Marks (Qualifying)", "1 Hour", "Min 40% aggregate & 33% each section"],
        ],
      },
    ],
    syllabusSections: [
      {
        name: "General Knowledge with Special Reference to J&K UT",
        marks: 36,
        questions: 36,
        topics: [
          "Current Events of National and International importance",
          "Indian History, Culture, Heritage and Freedom Struggle",
          "Physical & Political Geography of India and J&K",
          "J&K Reorganization Act, 2019 & Administrative Structure",
          "Rivers, Lakes, Passes, Crops, Tourism & Soils of J&K",
          "Panchayati Raj Act 1989 & Revenue Terminologies (Jamabandi, Girdawari, Intiqal)",
        ],
      },
      {
        name: "General English & Comprehension",
        marks: 24,
        questions: 24,
        topics: [
          "Tenses, Narration, Active & Passive Voice",
          "Articles, Prepositions, Clauses & Modals",
          "Synonyms, Antonyms, Idioms & Phrases",
          "Reading Comprehension & Error Spotting",
        ],
      },
      {
        name: "General Intelligence & Quantitative Reasoning",
        marks: 24,
        questions: 24,
        topics: [
          "Number System, Percentage, Profit & Loss, Ratio & Proportion",
          "Time, Work, Speed & Distance",
          "Letter & Number Series, Coding-Decoding, Direction Sense",
          "Blood Relations, Venn Diagrams & Mensuration Basics",
        ],
      },
      {
        name: "Knowledge of Computers",
        marks: 18,
        questions: 18,
        topics: [
          "Fundamentals of Computer Hardware & Input/Output Devices",
          "Operating Systems (Windows & Linux Basics)",
          "MS Word, MS Excel Formulas & MS PowerPoint Shortcuts",
          "Internet, Email Protocols, Cyber Security & IT Abbreviations",
        ],
      },
      {
        name: "Working Knowledge of Urdu (Qualifying Paper)",
        marks: 50,
        topics: [
          "Reading Passage Comprehension in Urdu Script",
          "Letter / Application Writing in Official Revenue Context",
          "Simple Paragraph Translation (English to Urdu & Urdu to English)",
        ],
      },
    ],
    faqs: [
      {
        question: "Are Urdu marks counted in the final JKSSB Patwari merit list?",
        answer: "Urdu is a qualifying test (minimum 40% overall with 33% in both Reading and Writing sections). Final merit is prepared from the objective paper marks after qualifying Urdu.",
      },
      {
        question: "What is the negative marking in JKSSB Patwari?",
        answer: "There is a deduction of 0.25 marks for every incorrect answer in the objective test.",
      },
    ],
    tags: ["JKSSB Patwari Syllabus", "Revenue Department", "Urdu Qualifying Paper", "J&K GK"],
    authorName: "JKExamHub Academic Team",
    seoTitle: "JKSSB Patwari Syllabus 2026 PDF: Complete Subject-Wise Topics & Urdu Paper Guide",
    seoDescription: "Download JKSSB Patwari Syllabus 2026 PDF with topic checklist, 120-mark objective distribution, Urdu qualifying rules, and free mock test links.",
    seoKeywords: "JKSSB Patwari syllabus 2026, JKSSB Patwari Urdu paper, Patwari syllabus PDF",
    contentHtml: `<p>The <strong>JKSSB Patwari (Revenue Department)</strong> selection process evaluates both objective aptitude and practical working knowledge of Urdu. Use the interactive checklist below to track your preparation topic by topic—your progress saves automatically in your browser.</p>
<h2>Key Strategy for High Merit</h2>
<ul>
  <li><strong>J&amp;K Geography &amp; Revenue Terms:</strong> Master all 20 districts, river tributaries, passes, and basic revenue record terminology (<em>Jamabandi, Khasra Girdawari, Mutation</em>).</li>
  <li><strong>Practice Urdu Script Daily:</strong> Even top objective scorers get disqualified if they score below 33% in Urdu reading or writing—practice translation and official application formats weekly.</li>
</ul>`,
    seedPdf: {
      fileName: "jkssb-patwari-syllabus-2026.pdf",
      title: "JKSSB Patwari Syllabus 2026 - Official Topic Breakdown",
      kind: "syllabus_pdf",
      lines: [
        "JKSSB Patwari (Revenue Department) - Complete Syllabus",
        "1. General Knowledge & J&K UT (36 Marks): History, Geography, Rivers, J&K Reorg Act 2019",
        "2. General English (24 Marks): Grammar, Comprehension, Narration, Voice, Synonyms",
        "3. Reasoning & Basic Maths (24 Marks): Percentage, Ratio, Series, Coding-Decoding",
        "4. Computer Knowledge (18 Marks): Hardware, OS, MS Office, Networking, Security",
        "5. Working Knowledge of Urdu (50 Marks Qualifying): Reading + Writing (40% aggregate)",
        "Negative Marking: 0.25 marks deducted per wrong MCQ.",
      ],
    },
  },
  {
    boardSlug: "jkssb",
    slug: "jkssb-junior-assistant-syllabus-2026-typing-test",
    title: "JKSSB Junior Assistant Syllabus 2026 PDF: 80 Marks Written + 20 Marks Typing Test",
    subtitle: "Complete 80+20 scoring breakdown, 35 WPM computer typing rules, and subject checklist.",
    excerpt: "Full JKSSB Junior Assistant Syllabus 2026 with 80 marks CBT/OMR distribution, 20 marks skill test formula (35 WPM at 90% accuracy), and downloadable PDF.",
    type: "syllabus",
    category: "Clerical & Secretariat",
    status: "published",
    examStatus: "active",
    isFeatured: false,
    advtNumber: "Clerical / General Cadre",
    vacancies: "Multiple Departments",
    qualification: "Graduation + 35 WPM Typing Speed",
    ageLimit: "18–40 Years",
    salary: "Level-4 (₹25,500 – ₹81,100)",
    officialUrl: "https://jkssb.nic.in/Syllabus.html",
    coverImage: "/images/covers/jkssb-cover.svg",
    tables: [
      {
        title: "80 + 20 Composite Selection Breakdown",
        columns: ["Component", "Max Marks", "Key Rule"],
        rows: [
          ["Written Examination (Objective)", "80 Marks", "80 MCQs · 80 Minutes · -0.25 negative"],
          ["Computer Skill / Typing Test", "20 Marks", "Minimum 35 WPM speed with 90%+ accuracy"],
        ],
      },
    ],
    syllabusSections: [
      {
        name: "General English",
        marks: 20,
        questions: 20,
        topics: ["Comprehension & Vocabulary", "Tenses, Rearranging Jumbled Sentences", "Clauses, Modals, Narration", "Homonyms, Synonyms, Antonyms & Prepositions"],
      },
      {
        name: "General Awareness with Special Reference to J&K",
        marks: 20,
        questions: 20,
        topics: ["Current Affairs (National & J&K)", "Political & Physical Divisions of India", "History, Economy, Culture & Heritage of J&K", "J&K Reorganisation Act 2019 & Centrally Sponsored Schemes"],
      },
      {
        name: "Numerical & Reasoning Ability",
        marks: 20,
        questions: 20,
        topics: ["Basic Arithmetic (Percentage, Average, Time & Work, Ratio)", "Number Series, Letter Series, Coding-Decoding", "Direction Sense & Mathematical Reasoning"],
      },
      {
        name: "Basic Concepts of Computers",
        marks: 20,
        questions: 20,
        topics: ["Computer Fundamentals & Memory Hierarchy", "Hardware & Software Concepts", "MS Word, MS Excel, MS Access & PowerPoint", "Open Source Technologies, Web Browsers & Email"],
      },
    ],
    faqs: [
      {
        question: "How are the 20 marks for the Junior Assistant typing test calculated?",
        answer: "Only candidates achieving at least 35 words per minute with 90% accuracy qualify; proportional marks out of 20 are awarded based on net typing speed above the threshold.",
      },
    ],
    tags: ["JKSSB Junior Assistant", "Typing Test 35 WPM", "Syllabus PDF"],
    authorName: "JKExamHub Academic Team",
    seoTitle: "JKSSB Junior Assistant Syllabus 2026 PDF – 80 Marks Written + 20 Marks Typing",
    seoDescription: "Download JKSSB Junior Assistant Syllabus 2026 PDF with 80+20 marks pattern, 35 WPM skill test scoring, and interactive topic tracker.",
    contentHtml: `<p>The <strong>JKSSB Junior Assistant</strong> post combines an <strong>80-mark objective test</strong> with a <strong>20-mark computer typing skill test</strong>. Because final merit scales your net typing speed alongside your MCQ score, mastering both accuracy and speed is essential.</p>`,
    seedPdf: {
      fileName: "jkssb-junior-assistant-syllabus-2026.pdf",
      title: "JKSSB Junior Assistant Syllabus 2026 (80+20 Scheme)",
      kind: "syllabus_pdf",
      lines: [
        "JKSSB Junior Assistant Syllabus & Skill Test Rules",
        "Written Test (80 Marks / 80 MCQs): English (20), J&K GK (20), Reasoning/Maths (20), Computers (20)",
        "Skill Test (20 Marks): Minimum 35 WPM with >= 90% accuracy",
        "Negative Marking: 0.25 marks per incorrect response",
      ],
    },
  },
  {
    boardSlug: "jkssb",
    slug: "jkssb-finance-accounts-assistant-faa-syllabus-2026",
    title: "JKSSB Finance Accounts Assistant (FAA) Syllabus 2026: 120 Marks Topic Breakdown",
    subtitle: "Complete 8-section syllabus covering Accountancy, Economics, Statistics, Science, Computer & J&K GK.",
    excerpt: "JKSSB Finance Accounts Assistant (FAA) Syllabus 2026 PDF covering Accountancy & Bookkeeping (30 Marks), Economics, Statistics, General Science, Maths & J&K UT GK.",
    type: "syllabus",
    category: "Finance & Accounts",
    status: "published",
    examStatus: "active",
    isFeatured: false,
    advtNumber: "Finance Dept FAA",
    vacancies: "Finance Department Cadre",
    qualification: "Graduation (Any Stream)",
    salary: "Level-5 (₹29,200 – ₹92,300)",
    officialUrl: "https://jkssb.nic.in/Syllabus.html",
    coverImage: "/images/covers/jkssb-cover.svg",
    tables: [
      {
        title: "FAA 120-Mark Subject Weightage",
        columns: ["Subject", "Marks", "Weightage"],
        rows: [
          ["General Knowledge (with J&K Special Ref)", "30", "25%"],
          ["Accountancy & Bookkeeping", "30", "25%"],
          ["General English", "10", "8.3%"],
          ["Statistics", "10", "8.3%"],
          ["Mathematics", "10", "8.3%"],
          ["General Economics", "10", "8.3%"],
          ["General Science", "10", "8.3%"],
          ["Knowledge of Computers", "10", "8.3%"],
        ],
      },
    ],
    syllabusSections: [
      {
        name: "Accountancy & Bookkeeping (30 Marks)",
        marks: 30,
        questions: 30,
        topics: [
          "Introduction to Financial Accounting & Accounting Equation",
          "Voucher Approach, Journal, Ledger & Trial Balance",
          "Bank Reconciliation Statement (BRS)",
          "Public Financial Management System (PFMS) & Cost Accounting Basics",
          "GST Laws, Auditing & Double Entry Bookkeeping",
        ],
      },
      {
        name: "General Knowledge & J&K UT (30 Marks)",
        marks: 30,
        questions: 30,
        topics: [
          "Current Affairs, Indian Constitution & Political History",
          "J&K History, Economy, Climate, Tourism & Handicrafts",
          "Indus Water Treaty, Hydroelectric Projects & Ramsar Wetlands of J&K",
        ],
      },
      {
        name: "Economics, Statistics, Maths, Science & Computers (60 Marks)",
        marks: 60,
        questions: 60,
        topics: [
          "Demand-Supply Elasticity, GDP, Fiscal Policy & RBI Functions",
          "Measures of Central Tendency, Probability & Index Numbers",
          "Simple & Compound Interest, Linear Equations, Coordinate Geometry",
          "Physics, Chemistry & Biology Daily Applications",
          "MS Office, Hardware, OS & Networking",
        ],
      },
    ],
    faqs: [
      {
        question: "Do non-commerce graduates qualify for JKSSB FAA?",
        answer: "Yes, any graduate from a recognized university is eligible for JKSSB Finance Accounts Assistant unless a subsequent notice specifies otherwise.",
      },
    ],
    tags: ["JKSSB FAA", "Accountancy", "Finance Accounts Assistant"],
    authorName: "JKExamHub Academic Team",
    seoTitle: "JKSSB Finance Accounts Assistant (FAA) Syllabus 2026 PDF – 120 Marks",
    seoDescription: "Subject-wise JKSSB FAA Syllabus 2026 PDF: Accountancy (30 marks), J&K GK (30 marks), Statistics, Economics, Maths, Science, English & Computers.",
    contentHtml: `<p>The <strong>Finance Accounts Assistant (FAA)</strong> exam carries <strong>120 marks</strong> across 8 core subjects, with 50% of the paper concentrated in <strong>Accountancy &amp; Bookkeeping</strong> and <strong>J&amp;K General Knowledge</strong>.</p>`,
    seedPdf: {
      fileName: "jkssb-faa-syllabus-2026.pdf",
      title: "JKSSB Finance Accounts Assistant (FAA) 120-Mark Syllabus",
      kind: "syllabus_pdf",
      lines: [
        "JKSSB Finance Accounts Assistant (FAA) - 120 Marks | 2 Hours | -0.25 Negative",
        "J&K GK (30) | Accountancy & Bookkeeping (30) | English (10) | Statistics (10)",
        "Mathematics (10) | Economics (10) | General Science (10) | Computers (10)",
      ],
    },
  },
  {
    boardSlug: "jkbopee",
    slug: "jkbopee-2026-admissions-bsc-nursing-jkcet-neet-counselling",
    title: "JKBOPEE Admissions & Counselling 2026: B.Sc. Nursing, JKCET, NEET UG/PG & AYUSH Notices",
    subtitle: "Latest JKBOPEE stray-round counselling updates, provisional merit lists, eligibility & official seat matrix PDFs.",
    excerpt: "Track all JKBOPEE 2026 admissions: B.Sc. Nursing & Paramedical entrance, JKCET B.E./B.Tech, NEET UG/PG & AYUSH stray-round physical counselling dates and PDFs.",
    type: "notification",
    category: "Medical & Engineering Admissions",
    status: "published",
    examStatus: "active",
    isFeatured: true,
    advtNumber: "Notification No. 280-BOPEE of 2026",
    vacancies: "Govt & Private Colleges across J&K / Ladakh",
    qualification: "10+2 (PCB / PCM) or NEET / AIAPGET Qualified",
    ageLimit: "Min 17 Years as on 31-12-2026",
    applicationFee: "₹1,000 – ₹1,500 Online",
    lastDate: "2026-12-06T17:00:00+05:30",
    officialUrl: "https://www.jkbopee.gov.in/",
    applyUrl: "https://www.jkbopee.gov.in/",
    coverImage: "/images/covers/jkbopee-cover.svg",
    keyDates: [
      { label: "Notice No. 280 (AYUSH UG Stray Round-3)", date: "27 Nov 2026", note: "Physical Counselling at BOPEE Office" },
      { label: "DDM/DDH Provisional Merit List Objections", date: "26 Nov – 02 Dec 2026", note: "Notice No. 279" },
      { label: "DNB / MD-MS Counselling Round Updates", date: "Ongoing Nov–Dec 2026", note: "Online Choice Filling" },
    ],
    tables: [
      {
        title: "Major Exams & Counselling Conducted by JKBOPEE",
        columns: ["Exam / Stream", "Courses Covered", "Selection Basis"],
        rows: [
          ["JKBOPEE B.Sc. Nursing / Paramedical", "B.Sc. Nursing, B.Sc. Paramedical, Tech Courses", "Common Entrance Test (CET) by BOPEE"],
          ["JKCET (Engineering)", "B.E. / B.Tech across Govt & Private Colleges in J&K", "JKCET Entrance / JEE Score (per notice)"],
          ["NEET UG / PG / AYUSH Counselling", "MBBS, BDS, BAMS, BUMS, BHMS, MD/MS, DNB", "NEET Merit + J&K/Ladakh Domicile Counselling"],
          ["B.Ed / Polytechnic / ANM / GNM", "Diploma Engineering, Nursing & Teaching", "BOPEE Merit / Entrance"],
        ],
      },
    ],
    faqs: [
      {
        question: "What documents are mandatory for JKBOPEE physical counselling?",
        answer: "Carry original J&K/Ladakh Domicile Certificate, 10th & 12th Marks Cards, NEET/BOPEE Score Card, Category Certificate (if applicable), and Birth Certificate.",
      },
    ],
    tags: ["JKBOPEE 2026", "B.Sc Nursing", "JKCET", "NEET J&K Counselling", "AYUSH"],
    authorName: "JKExamHub Admissions Desk",
    seoTitle: "JKBOPEE 2026 Notifications, Counselling Schedule, Seat Matrix & Merit List PDFs",
    seoDescription: "Latest JKBOPEE 2026 admission notifications for AYUSH Stray Round-3, NEET UG/PG, B.Sc. Nursing, JKCET Engineering & DDM/DDH merit lists with official PDFs.",
    contentHtml: `<p>The <strong>Jammu &amp; Kashmir Board of Professional Entrance Examinations (JKBOPEE)</strong> manages admissions to professional medical, nursing, engineering, and polytechnic programmes across J&amp;K and Ladakh.</p>
<h2>Active BOPEE Notices (Nov–Dec 2026)</h2>
<ul>
  <li><strong>AYUSH UG (BAMS/BUMS/BHMS) Stray Round-3:</strong> Physical counselling schedule and updated seat matrix published under Notification No. 280.</li>
  <li><strong>DDM/DDH Courses 2026:</strong> Provisional Merit List (PML) released; candidates can submit deficiency/objection documents physically at BOPEE Srinagar/Jammu offices.</li>
  <li><strong>DNB &amp; PG Medical Admissions:</strong> Online choice-filling and seat matrix PDFs live on the BOPEE portal.</li>
</ul>`,
    seedPdf: {
      fileName: "jkbopee-2026-admissions-counselling-guide.pdf",
      title: "JKBOPEE 2026 Counselling & Seat Matrix Checklist",
      kind: "official_pdf",
      lines: [
        "JKBOPEE 2026 Admissions & Counselling Quick Reference",
        "1. Mandatory Docs: J&K/Ladakh Domicile, 10+2 Marks, Entrance Admit/Score Card, Category Cert.",
        "2. Recent Notices: Notification No. 280 (AYUSH Stray Round 3), No. 279 (DDM/DDH PML)",
        "3. Official Website: https://www.jkbopee.gov.in/",
      ],
    },
  },
  {
    boardSlug: "jkbopee",
    slug: "jkbopee-bsc-nursing-jkcet-syllabus-2026-pdf",
    title: "JKBOPEE B.Sc. Nursing & JKCET 2026 Entrance Syllabus PDF: Physics, Chemistry & Biology/Maths",
    subtitle: "Complete NCERT 11th & 12th topic weightage, negative marking rules, and interactive chapter tracker.",
    excerpt: "Download JKBOPEE 2026 Entrance Syllabus PDF for B.Sc. Nursing, Paramedical (PCB) and JKCET Engineering (PCM) with chapter-wise marks distribution.",
    type: "syllabus",
    category: "Entrance Syllabus",
    status: "published",
    examStatus: "active",
    isFeatured: false,
    qualification: "10+2 Science (PCB for Nursing / PCM for JKCET)",
    officialUrl: "https://www.jkbopee.gov.in/",
    coverImage: "/images/covers/jkbopee-cover.svg",
    tables: [
      {
        title: "JKBOPEE Entrance Pattern",
        columns: ["Subject", "B.Sc. Nursing / Paramedical", "JKCET Engineering"],
        rows: [
          ["Physics", "60 Marks", "60 Marks"],
          ["Chemistry", "60 Marks", "60 Marks"],
          ["Biology / Mathematics", "60 Marks (Biology)", "60 Marks (Mathematics)"],
          ["Total Marks & Time", "180 MCQs · 3 Hours · -0.25 negative", "180 MCQs · 3 Hours · -0.25 negative"],
        ],
      },
    ],
    syllabusSections: [
      {
        name: "Physics (60 Marks)",
        marks: 60,
        questions: 60,
        topics: [
          "Physical World, Kinematics & Laws of Motion",
          "Work, Energy, Power & Rotational Motion",
          "Gravitation, Thermodynamics & Kinetic Theory",
          "Electrostatics, Current Electricity & Magnetism",
          "Optics, Dual Nature of Matter & Semiconductor Electronics",
        ],
      },
      {
        name: "Chemistry (60 Marks)",
        marks: 60,
        questions: 60,
        topics: [
          "Atomic Structure, Chemical Bonding & Thermodynamics",
          "Equilibrium, Electrochemistry & Chemical Kinetics",
          "d & f Block Elements, Coordination Compounds",
          "Hydrocarbons, Alcohols, Aldehydes, Amines & Biomolecules",
        ],
      },
      {
        name: "Biology / Mathematics (60 Marks)",
        marks: 60,
        questions: 60,
        topics: [
          "Diversity of Living Organisms & Cell Structure (Nursing/PCB)",
          "Human Physiology, Genetics & Biotechnology (Nursing/PCB)",
          "Calculus, Matrices, Vectors & Probability (JKCET/PCM)",
        ],
      },
    ],
    faqs: [
      {
        question: "Does JKBOPEE follow the 11th and 12th NCERT syllabus?",
        answer: "Yes, both JKCET and JKBOPEE B.Sc. Nursing / Paramedical tests strictly follow the Class 11 and 12 JKBOSE / NCERT curriculum.",
      },
    ],
    tags: ["JKBOPEE Syllabus", "B.Sc Nursing Syllabus", "JKCET 2026"],
    authorName: "JKExamHub Science Desk",
    seoTitle: "JKBOPEE B.Sc. Nursing & JKCET 2026 Syllabus PDF – Chapter-Wise Weightage",
    seoDescription: "Complete JKBOPEE B.Sc. Nursing, Paramedical and JKCET 2026 entrance syllabus with 180-mark pattern and interactive study checklist.",
    contentHtml: `<p>Both the <strong>JKBOPEE B.Sc. Nursing / Paramedical CET</strong> and <strong>JKCET Engineering Entrance</strong> evaluate <strong>180 objective questions (1 mark each, -0.25 negative marking)</strong> drawn from Class 11 and 12 Physics, Chemistry, and Biology/Mathematics.</p>`,
    seedPdf: {
      fileName: "jkbopee-nursing-jkcet-syllabus-2026.pdf",
      title: "JKBOPEE B.Sc. Nursing & JKCET 2026 Syllabus",
      kind: "syllabus_pdf",
      lines: [
        "JKBOPEE Entrance Exam Syllabus (180 Marks | 3 Hours | -0.25 Negative)",
        "Physics: 60 Marks (Mechanics, Optics, Electrostatics, Modern Physics)",
        "Chemistry: 60 Marks (Physical, Organic, Inorganic NCERT 11th & 12th)",
        "Biology (Nursing/Paramedical) OR Mathematics (JKCET): 60 Marks",
      ],
    },
  },
  {
    boardSlug: "jkpsc",
    slug: "jkpsc-jkas-combined-competitive-exam-2026-syllabus-notification",
    title: "JKPSC JKAS 2026 (Combined Competitive Exam): Syllabus, Exam Pattern, Eligibility & Official PDF",
    subtitle: "Complete Prelims (GS + CSAT), Mains (Essay, GS I–IV, Optional) & Personality Test structure for Jammu & Kashmir Administrative Service.",
    excerpt: "Comprehensive guide to JKPSC JKAS 2026: Prelims & Mains syllabus PDF, age limits, marks distribution, Civil Services Judicial updates, and marks cards.",
    type: "syllabus",
    category: "Gazetted & Administrative",
    status: "published",
    examStatus: "active",
    isFeatured: true,
    advtNumber: "JKPSC CCE / JKAS",
    vacancies: "JKAS, JKPS & JKAS Accounts Gazetted",
    qualification: "Bachelor's Degree in any discipline",
    ageLimit: "21–32 Years (OM) · 35 Years (Reserved)",
    applicationFee: "₹1,000 (General) · ₹500 (Reserved)",
    salary: "Pay Level-8 / Level-10 Gazetted",
    officialUrl: "https://jkpsc.nic.in/",
    applyUrl: "https://jkpsc.nic.in/",
    coverImage: "/images/covers/jkpsc-cover.svg",
    tables: [
      {
        title: "JKAS 3-Stage Examination Scheme",
        columns: ["Stage", "Papers", "Marks", "Nature"],
        rows: [
          ["Stage 1: Prelims", "GS Paper I (200) + CSAT Paper II (200)", "400 (CSAT 33% qualifying)", "Objective Screening · -1/3rd negative"],
          ["Stage 2: Mains", "Qualifying English + Essay (250) + GS I–IV (1000) + Optional I–II (500)", "1750 Marks", "Descriptive Written Merit"],
          ["Stage 3: Interview", "Personality Test", "275 Marks", "Final Merit = 2025 Marks"],
        ],
      },
    ],
    syllabusSections: [
      {
        name: "Prelims GS Paper I (200 Marks)",
        marks: 200,
        questions: 100,
        topics: [
          "Current Events of National & International Importance",
          "History of India & Indian National Movement",
          "Indian & World Geography + J&K Physiography & Drainage",
          "Indian Polity, Constitution, Panchayati Raj & Public Policy",
          "Economic & Social Development, Poverty, Demographics",
          "Environment, Biodiversity, Climate Change & General Science",
        ],
      },
      {
        name: "Prelims CSAT Paper II (200 Marks — 33% Qualifying)",
        marks: 200,
        questions: 80,
        topics: [
          "Comprehension & Interpersonal Communication",
          "Logical Reasoning & Analytical Ability",
          "Basic Numeracy & Data Interpretation (Class X Level)",
        ],
      },
      {
        name: "Mains GS I, II, III & IV + Optional",
        marks: 1750,
        topics: [
          "GS-I: Indian Heritage, Modern History, Geography & Society",
          "GS-II: Governance, Constitution, Polity, Social Justice & IR",
          "GS-III: Economy, Agriculture, Science & Tech, Disaster Management & Security",
          "GS-IV: Ethics, Integrity, Aptitude & Administrative Case Studies",
          "One Optional Subject (Paper I & II — 250 Marks each)",
        ],
      },
    ],
    faqs: [
      {
        question: "Is JKAS Prelims CSAT paper counted for cutoff?",
        answer: "No. Like UPSC CSE, CSAT Paper II requires 33% qualifying marks (66/200), and Prelims merit is decided solely on GS Paper I.",
      },
      {
        question: "Where do JKPSC marks cards and deficiency notices release?",
        answer: "All official JKPSC notifications, Assistant Professor/Tutor deficiency notices, and KCSJ/JKAS marks cards release on jkpsc.nic.in.",
      },
    ],
    tags: ["JKPSC", "JKAS 2026", "KAS Syllabus", "Combined Competitive Exam"],
    authorName: "JKExamHub Civil Services Desk",
    seoTitle: "JKPSC JKAS 2026 Syllabus PDF, Exam Pattern, Eligibility & Cutoffs",
    seoDescription: "Download JKPSC JKAS 2026 Prelims & Mains syllabus PDF. Full 2,025-mark scheme, GS I-IV topics, optional subjects & age limits.",
    contentHtml: `<p>The <strong>Jammu &amp; Kashmir Public Service Commission (JKPSC)</strong> conducts the prestigious <strong>Combined Competitive Examination (JKAS / JKPS)</strong> along with Civil Services (Judicial), Assistant Professor, and Medical Officer recruitments.</p>
<h2>Recent JKPSC Portal Highlights</h2>
<p>Alongside JKAS preparations, JKPSC actively publishes marks cards for <em>Civil Services (Judicial)</em>, <em>CCE Mains</em>, and recruitment deficiency/shortlisting notices for Higher Education and Health &amp; Medical Education posts.</p>`,
    seedPdf: {
      fileName: "jkpsc-jkas-2026-syllabus-scheme.pdf",
      title: "JKPSC JKAS Combined Competitive Exam 2026 Syllabus",
      kind: "syllabus_pdf",
      lines: [
        "JKPSC JKAS (CCE) Examination Structure",
        "Prelims: GS-I (200 Marks Merit) + CSAT-II (200 Marks, 33% Qualifying)",
        "Mains (1750 Marks): Essay (250) + GS I-IV (4x250) + Optional I-II (2x250)",
        "Interview / Personality Test: 275 Marks | Grand Total: 2025 Marks",
      ],
    },
  },
  {
    boardSlug: "jk-high-court",
    slug: "jk-high-court-recruitment-2026-junior-assistant-steno-reader",
    title: "J&K High Court Recruitment 2026: Junior Assistant, Steno-Typist, Reader & Judicial Posts Guide",
    subtitle: "High Court of J&K and Ladakh recruitment scheme, CBT/OMR pattern, shorthand/typing standards & official notice links.",
    excerpt: "Complete J&K High Court Recruitment 2026 guide covering Junior Assistant, Senior/Junior Scale Stenographer, Reader, System Assistant & Driver vacancies, syllabus & PDFs.",
    type: "notification",
    category: "Judiciary & Court Staff",
    status: "published",
    examStatus: "active",
    isFeatured: true,
    advtNumber: "High Court Recruitment Cell",
    vacancies: "Divisional & District Judiciary Cadres",
    qualification: "Graduation / LLB (post-wise) + Typing/Shorthand",
    ageLimit: "18–40 Years (OM) · 43 Years (Reserved)",
    applicationFee: "₹500 – ₹1,000",
    salary: "Level-4 to Level-7 (Pay Matrix)",
    officialUrl: "https://jkhighcourt.nic.in/notice.php",
    applyUrl: "https://jkhighcourt.nic.in/",
    coverImage: "/images/covers/jkhighcourt-cover.svg",
    keyDates: [
      { label: "Official Notices & Recruitment Feed", date: "Updated Weekly", note: "Monitor jkhighcourt.nic.in/notice.php" },
      { label: "Advocate CIS & Enrollment Updates", date: "19 Nov 2026", note: "Published on High Court Portal" },
    ],
    tables: [
      {
        title: "J&K High Court Popular Posts & Selection Stages",
        columns: ["Post", "Qualification", "Selection Stages"],
        rows: [
          ["Junior Assistant (Subordinate Courts)", "Graduation + 35 WPM Computer Typing", "Typing Test + Written Exam (OMR/CBT)"],
          ["Junior / Senior Scale Stenographer", "Graduation + 65/80 WPM Shorthand & Typing", "Shorthand Skill Test + Written + Viva"],
          ["Reader (Gazetted)", "Graduate in Law (LLB)", "Written Examination + Interview"],
          ["Driver Grade-II", "Matric + Valid Driving License", "Driving Skill Test + Written Test"],
        ],
      },
    ],
    faqs: [
      {
        question: "Where does the High Court of J&K and Ladakh publish official admit cards and answer keys?",
        answer: "All recruitment notifications, provisional answer keys, and admit card links are announced on jkhighcourt.nic.in under the Recruitment accordion and notice.php.",
      },
    ],
    tags: ["JK High Court", "Junior Assistant Court", "Steno Typist", "Judiciary Jobs"],
    authorName: "JKExamHub Judiciary Desk",
    seoTitle: "J&K High Court Recruitment 2026 – Junior Assistant, Steno, Reader Syllabus & Notices",
    seoDescription: "J&K High Court & Ladakh recruitment portal: Junior Assistant, Stenographer, Reader & Civil Judge exam pattern, skill test norms, answer keys & PDFs.",
    contentHtml: `<p>The <strong>High Court of Jammu &amp; Kashmir and Ladakh</strong> conducts independent recruitments for both High Court Secretariat and Subordinate District Judiciary positions via its dedicated Recruitment Cell.</p>
<h2>High Court Recruitment Syllabus Highlights</h2>
<ul>
  <li><strong>Written Test Focus:</strong> General English, General Knowledge (with J&amp;K focus), Basic Computer Awareness, and Constitutional/Judicial Fundamentals (for Reader/Munsiff).</li>
  <li><strong>Skill Test First:</strong> For Stenographers and Junior Assistants, qualifying the shorthand/typing speed threshold is mandatory before final written ranking.</li>
</ul>`,
    seedPdf: {
      fileName: "jk-high-court-recruitment-guide-2026.pdf",
      title: "High Court of J&K and Ladakh - Recruitment & Exam Scheme",
      kind: "official_pdf",
      lines: [
        "High Court of J&K and Ladakh Recruitment Reference",
        "Posts: Junior Assistant, Steno-Typist, Reader, System Assistant, Driver",
        "Official Notice Feed: https://jkhighcourt.nic.in/notice.php",
        "Always check division (Jammu vs Kashmir) before downloading Admit Cards.",
      ],
    },
  },
  {
    boardSlug: "jk-universities",
    slug: "kashmir-jammu-skuast-admissions-2026-notifications-syllabus",
    title: "J&K Universities 2026: University of Kashmir, Jammu University & SKUAST-K/J Admissions & Syllabus",
    subtitle: "Centralized tracker for KUET, JUET/CUET-PG, SKUAST-K/J UET Entrance Notifications, PhD Lists & Course Syllabi.",
    excerpt: "Stay updated on University of Kashmir, University of Jammu, SKUAST-Kashmir & SKUAST-Jammu 2026 admission circulars, faculty recruitments, and syllabus downloads.",
    type: "notification",
    category: "University Admissions",
    status: "published",
    examStatus: "active",
    isFeatured: false,
    advtNumber: "2026 Academic & Entrance Session",
    qualification: "10+2 / Graduation / Master's (Course-wise)",
    officialUrl: "https://www.kashmiruniversity.net/",
    coverImage: "/images/covers/universities-cover.svg",
    tables: [
      {
        title: "J&K Major Universities Official Portals",
        columns: ["University", "Key Exams / Notices", "Official Portal"],
        rows: [
          ["University of Kashmir (KU)", "KUET PG/UG, Departmental Notifications, Date Sheets", "kashmiruniversity.net"],
          ["University of Jammu (JU)", "PG/UG Admissions, PhD Lists, BOS Syllabus Downloads", "jammuuniversity.ac.in"],
          ["SKUAST-Kashmir", "UET Agriculture/Vet/Horticulture, Faculty Recruitment (IUMS)", "skuastkashmir.ac.in"],
          ["SKUAST-Jammu", "SKUAST-J CET Admissions, ICAR Accreditation Notices", "skuastjammu.ac.in"],
        ],
      },
    ],
    faqs: [
      {
        question: "Does JKExamHub monitor University of Kashmir and SKUAST automatically?",
        answer: "Yes! Our automated scraper checks Kashmir University's live notification AJAX feed, Jammu University announcements, and SKUAST-Jammu admission notices every 30 minutes.",
      },
    ],
    tags: ["Kashmir University", "Jammu University", "SKUAST-K", "SKUAST-J", "J&K Admissions"],
    authorName: "JKExamHub Admissions Desk",
    seoTitle: "J&K Universities 2026: Kashmir Univ, Jammu Univ & SKUAST Admissions & Syllabus",
    seoDescription: "Live admission notifications, entrance test syllabi, and PhD lists for University of Kashmir, University of Jammu, SKUAST-K and SKUAST-J.",
    contentHtml: `<p>Track all higher-education admissions, entrance tests, and faculty/non-teaching recruitment circulars across Jammu &amp; Kashmir's premier universities in one place.</p>`,
    seedPdf: {
      fileName: "jk-universities-admissions-tracker-2026.pdf",
      title: "J&K Universities & SKUAST Admissions Directory 2026",
      kind: "official_pdf",
      lines: [
        "J&K Universities & SKUAST Admissions Overview",
        "University of Kashmir: kashmiruniversity.net (KUET & Departmental Notices)",
        "University of Jammu: jammuuniversity.ac.in (PG/UG/PhD & Syllabus Downloads)",
        "SKUAST-K & SKUAST-J: skuastkashmir.ac.in / skuastjammu.ac.in",
      ],
    },
  },
  {
    boardSlug: "jk-bank-others",
    slug: "jk-bank-po-banking-associate-2026-syllabus-exam-pattern",
    title: "J&K Bank PO & Banking Associate 2026: Complete Syllabus, Prelims/Mains Pattern & Study Notes",
    subtitle: "IBPS-aligned pattern for J&K Bank Probationary Officer and Banking Associate posts with section timers.",
    excerpt: "Prepare for J&K Bank PO & Banking Associate 2026 exams: Prelims & Mains syllabus PDF, sectional timing, Quantitative Aptitude, Reasoning & Banking Awareness.",
    type: "syllabus",
    category: "Banking & Finance",
    status: "published",
    examStatus: "upcoming",
    isFeatured: false,
    qualification: "Graduation in any discipline",
    ageLimit: "20–32 Years (PO) · 20–30 Years (Associate)",
    officialUrl: "https://www.jkbank.com/",
    coverImage: "/images/covers/jkbank-cover.svg",
    tables: [
      {
        title: "J&K Bank PO & Banking Associate Exam Structure",
        columns: ["Phase", "Sections", "Marks / Duration"],
        rows: [
          ["Prelims (PO & Associate)", "English (30) + Quantitative Aptitude (35) + Reasoning (35)", "100 Marks · 60 Mins (20m/section)"],
          ["Mains (PO Only)", "Reasoning/Computer, General/Banking Awareness, English, Data Analysis + Descriptive", "200 + 25 Marks · 3.5 Hours"],
        ],
      },
    ],
    syllabusSections: [
      {
        name: "Quantitative Aptitude & Data Interpretation",
        marks: 35,
        questions: 35,
        topics: ["Simplification, Quadratic Equations & Number Series", "Bar/Line/Pie Data Interpretation", "Arithmetic Word Problems (Profit/Loss, SI/CI, Time & Work, Mixtures)"],
      },
      {
        name: "Reasoning Ability & Puzzles",
        marks: 35,
        questions: 35,
        topics: ["Floor, Box, Linear & Circular Seating Puzzles", "Syllogisms, Inequalities & Blood Relations", "Alphanumeric Series & Direction Sense"],
      },
      {
        name: "English & Banking Awareness",
        marks: 30,
        questions: 30,
        topics: ["Reading Comprehension, Cloze Test & Para Jumbles", "RBI Monetary Policy, Basel Norms, UPI & Digital Banking", "J&K Economy & Financial Inclusion Schemes"],
      },
    ],
    faqs: [
      {
        question: "Is there sectional timing in J&K Bank exams?",
        answer: "Yes, J&K Bank exams follow the IBPS computer-based interface with a strict 20-minute timer per section in Prelims and -0.25 negative marking.",
      },
    ],
    tags: ["JK Bank PO", "Banking Associate", "IBPS Pattern"],
    authorName: "JKExamHub Banking Desk",
    seoTitle: "J&K Bank PO & Banking Associate 2026 Syllabus, Exam Pattern & Prep PDF",
    seoDescription: "Complete J&K Bank PO & Banking Associate 2026 syllabus, Prelims/Mains sectional timing, cutoffs & study checklist.",
    contentHtml: `<p><strong>J&amp;K Bank</strong> conducts large-scale recruitment for Probationary Officers (PO) and Banking Associates following the IBPS online CBT format with strict sectional timers.</p>`,
    seedPdf: {
      fileName: "jk-bank-po-associate-syllabus-2026.pdf",
      title: "J&K Bank PO & Banking Associate Syllabus 2026",
      kind: "syllabus_pdf",
      lines: [
        "J&K Bank PO & Banking Associate 2026 Pattern",
        "Prelims: English (30), Quantitative Aptitude (35), Reasoning (35) - 20 mins each",
        "Negative Marking: 0.25 per incorrect option",
      ],
    },
  },
  {
    boardSlug: "jkssb",
    slug: "jammu-and-kashmir-geography-20-districts-rivers-lakes-passes-notes",
    title: "Jammu & Kashmir Complete Geography Notes 2026: 20 Districts, Rivers, Lakes, Passes & Ramsar Sites",
    subtitle: "High-yield revision notes tailored for JKSSB Patwari, FAA, Junior Assistant, Constable & JKPSC JKAS Prelims.",
    excerpt: "Master Jammu & Kashmir Geography for JKSSB and JKAS exams: all 20 districts, Jhelum & Chenab river origins, Wular/Dal/Mansar lakes, mountain passes & Ramsar wetlands + PDF.",
    type: "study_material",
    category: "J&K General Knowledge",
    status: "published",
    examStatus: "active",
    isFeatured: true,
    officialUrl: "https://jkssb.nic.in/",
    coverImage: "/images/covers/jk-geography-cover.svg",
    galleryImages: [
      {
        url: "/images/covers/jk-geography-cover.svg",
        alt: "Jammu and Kashmir 20 Districts, Rivers and Mountain Passes Study Diagram",
        caption: "Quick Visual Reference: Kashmir & Jammu Divisions, Major Rivers & Mountain Passes",
      },
    ],
    tables: [
      {
        title: "Major Rivers of Jammu & Kashmir — Origins & Projects",
        columns: ["River", "Ancient / Sanskrit Name", "Origin", "Key Hydro Projects"],
        rows: [
          ["Jhelum", "Vitasta", "Verinag Spring (Anantnag)", "Uri-I, Uri-II, Lower Jhelum, Kishanganga (Tributary)"],
          ["Chenab", "Askini / Chandrabhaga", "Bara-lacha la Pass (HP)", "Salal, Baglihar, Dul Hasti, Pakal Dul, Ratle"],
          ["Ravi", "Parushani / Iravati", "Kullu Hills near Rohtang", "Ranjit Sagar (Thein) Dam"],
          ["Tawi", "Surya Putri", "Kailash Kund (Bhaderwah)", "Flows through Jammu City into Chenab"],
        ],
      },
      {
        title: "Important Mountain Passes & Tunnels of J&K",
        columns: ["Pass / Tunnel", "Connects", "Key Exam Fact"],
        rows: [
          ["Banihal Pass / Qazigund-Banihal Tunnel", "Jammu ↔ Kashmir Valley", "NH-44; 8.45 km Navyug Tunnel bypasses snow blockades"],
          ["Zoji La Pass", "Srinagar ↔ Leh (Ladakh)", "NH-1; Zojila all-weather tunnel under construction"],
          ["Pir Panjal Pass (Peer Ki Gali)", "Poonch ↔ Shopian", "Historic Mughal Road route"],
          ["Sinthan Top", "Kishtwar ↔ Anantnag", "Connects Chenab Valley to South Kashmir"],
        ],
      },
      {
        title: "Lakes & Ramsar Wetlands in J&K",
        columns: ["Water Body", "District", "Exam Trivia"],
        rows: [
          ["Wular Lake", "Bandipora", "Largest freshwater lake in India; fed by Jhelum; Ramsar Site"],
          ["Dal Lake", "Srinagar", "Jewel in the crown of Kashmir; floating Char Chinar & houseboats"],
          ["Mansar & Surinsar", "Samba / Udhampur", "Twin lakes in Jammu division; designated Ramsar Sites"],
          ["Hokera & Shallabugh", "Srinagar / Budgam / Ganderbal", "Crucial migratory bird Ramsar wetlands"],
        ],
      },
    ],
    faqs: [
      {
        question: "How many districts are in the Union Territory of Jammu & Kashmir?",
        answer: "Jammu & Kashmir UT has 20 districts divided equally between Kashmir Division (10 districts) and Jammu Division (10 districts).",
      },
      {
        question: "Which is the longest railway tunnel in India located in J&K?",
        answer: "The T-50 (Sumer–Arpinchala) and Pir Panjal Railway Tunnel (Banihal–Qazigund, 11.215 km) on the USBRL line are landmark engineering questions frequently asked in JKSSB exams.",
      },
    ],
    tags: ["J&K Geography", "20 Districts", "JKSSB Notes", "JKAS Study Material", "PDF Notes"],
    authorName: "JKExamHub Faculty Desk",
    seoTitle: "Jammu & Kashmir Geography Notes 2026 PDF – 20 Districts, Rivers, Lakes & Passes",
    seoDescription: "Free high-yield Jammu & Kashmir geography study material PDF for JKSSB & JKAS: 20 districts, Jhelum/Chenab projects, lakes, Ramsar sites & passes.",
    contentHtml: `<p>Every <strong>JKSSB, JKPSC/JKAS, and J&amp;K High Court</strong> examination allocates 15%–30% of its General Awareness section to <strong>Jammu &amp; Kashmir Geography, Economy, and Heritage</strong>. Download the concise PDF revision sheet below for last-minute revision.</p>
<h2>1. Administrative Divisions (20 Districts)</h2>
<ul>
  <li><strong>Kashmir Division (10 Districts):</strong> Srinagar, Anantnag, Baramulla, Budgam, Pulwama, Shopian, Kulgam, Bandipora, Ganderbal, Kupwara.</li>
  <li><strong>Jammu Division (10 Districts):</strong> Jammu, Samba, Kathua, Udhampur, Reasi, Rajouri, Poonch, Doda, Kishtwar, Ramban.</li>
</ul>
<h2>2. Physiographic Zones</h2>
<p>From south to north, J&amp;K transitions across the <strong>Outer Plains (Kandi belt)</strong> of Jammu/Kathua/Samba, the <strong>Shiwalik Foothills</strong>, the <strong>Pir Panjal / Middle Himalayas</strong>, the fertile <strong>Kashmir Valley (Karewa deposits famous for Pampore Saffron)</strong>, and the <strong>Greater Himalayan Range</strong>.</p>`,
    seedPdf: {
      fileName: "jk-geography-master-revision-notes-2026.pdf",
      title: "Jammu & Kashmir Complete Geography Master Notes 2026",
      kind: "study_notes",
      lines: [
        "JKExamHub Study Material - Jammu & Kashmir Geography",
        "Divisions: 2 (Kashmir 10 Districts, Jammu 10 Districts) = 20 Districts Total",
        "Major Rivers: Jhelum (Vitasta - Verinag), Chenab (Askini - Bara-lacha), Tawi (Surya Putri)",
        "Ramsar Sites in J&K: Wular Lake, Hokera Wetland, Surinsar-Mansar, Hygam, Shallabugh",
        "Karewa Soils: Lacustrine deposits in Pampore ideal for Saffron & Almond cultivation",
      ],
    },
  },
  {
    boardSlug: "jkpsc",
    slug: "jk-reorganisation-act-2019-polity-revision-notes-pdf",
    title: "J&K Reorganisation Act 2019 & UT Polity Notes: High-Yield Articles, Schedules & MCQs PDF",
    subtitle: "Essential legislative summary covering Parts, Sections, UT Legislature powers, High Court jurisdiction & UPSC/JKSSB questions.",
    excerpt: "Master the Jammu and Kashmir Reorganisation Act 2019 for JKSSB & JKAS exams: key dates, Sections, Schedules, Lok Sabha/Rajya Sabha seats & downloadable PDF notes.",
    type: "study_material",
    category: "Polity & Acts",
    status: "published",
    examStatus: "active",
    isFeatured: false,
    officialUrl: "https://jkssb.nic.in/",
    coverImage: "/images/covers/jkpsc-cover.svg",
    tables: [
      {
        title: "J&K Reorganisation Act, 2019 — Quick Fact Sheet",
        columns: ["Parameter", "Details"],
        rows: [
          ["Bill Introduced & Passed", "Rajya Sabha: 5 Aug 2019 · Lok Sabha: 6 Aug 2019 · Presidential Assent: 9 Aug 2019"],
          ["Appointed Day (Came into Effect)", "31 October 2019 (National Unity Day)"],
          ["Structure of the Act", "14 Parts, 103 Sections, 5 Schedules"],
          ["Parliamentary Seats (J&K UT)", "5 Lok Sabha Seats · 4 Rajya Sabha Seats"],
          ["Common High Court", "High Court of Jammu & Kashmir and Ladakh (Schedule 4 / Section 75)"],
        ],
      },
    ],
    faqs: [
      {
        question: "How many Schedules and Sections are in the J&K Reorganisation Act 2019?",
        answer: "The Act consists of 14 Parts, 103 Sections, and 5 Schedules (including Central Laws made applicable under Schedule 5).",
      },
    ],
    tags: ["J&K Reorganisation Act 2019", "JKSSB Polity Notes", "JKAS Notes"],
    authorName: "JKExamHub Polity Desk",
    seoTitle: "J&K Reorganisation Act 2019 Notes PDF – Sections, Schedules & Exam Facts",
    seoDescription: "Quick revision notes and downloadable PDF on the Jammu & Kashmir Reorganisation Act 2019 for JKSSB Patwari, FAA, Junior Assistant & JKAS.",
    contentHtml: `<p>Questions from the <strong>Jammu and Kashmir Reorganisation Act, 2019</strong> appear in virtually every JKSSB and JKPSC paper. Keep these exact section numbers, dates, and schedule facts handy.</p>`,
    seedPdf: {
      fileName: "jk-reorganisation-act-2019-notes.pdf",
      title: "J&K Reorganisation Act 2019 - Exam Revision Notes",
      kind: "study_notes",
      lines: [
        "J&K Reorganisation Act, 2019 - Quick Facts",
        "Assent: 09 August 2019 | Effective Date: 31 October 2019",
        "Parts: 14 | Sections: 103 | Schedules: 5",
        "J&K UT Seats: 5 Lok Sabha, 4 Rajya Sabha | Ladakh UT: 1 Lok Sabha, No Legislature",
      ],
    },
  },
  {
    boardSlug: "jkssb",
    slug: "jkssb-previous-year-question-papers-archive-pdf",
    title: "JKSSB Previous Year Question Papers (2021–2026) PDF Archive: Patwari, FAA, JA & JE",
    subtitle: "Solved question booklets with official final answer keys for topic trend analysis.",
    excerpt: "Download solved JKSSB Previous Year Question Papers (PYQs) PDF for Patwari, Junior Assistant, Finance Accounts Assistant, VLW & JE Civil.",
    type: "pyq",
    category: "Previous Year Papers",
    status: "published",
    examStatus: "active",
    isFeatured: false,
    officialUrl: "https://jkssb.nic.in/",
    coverImage: "/images/covers/jkssb-cover.svg",
    tables: [
      {
        title: "Solved PYQ Archive & Difficulty Insights",
        columns: ["Exam", "Year / Shift", "Key Trend Observed"],
        rows: [
          ["JKSSB Patwari (Objective)", "2024–2025", "Heavy focus on J&K Geography, Panchayati Raj & MS Excel shortcuts"],
          ["Finance Accounts Assistant (FAA)", "2024", "Conceptual Accountancy + PFMS + Numerical Statistics"],
          ["Junior Assistant", "2025", "Standard NCERT GK + Grammar error spotting + Computer hardware"],
          ["Police Constable", "2024–2025", "Current affairs + Basic Reasoning + J&K History"],
        ],
      },
    ],
    faqs: [
      {
        question: "Do JKSSB exams repeat previous year questions?",
        answer: "Core concepts in J&K History, Rivers, MS Office shortcuts, and English grammar repeat heavily across shifts with rephrased options.",
      },
    ],
    tags: ["JKSSB PYQ", "Previous Papers PDF", "Solved Question Papers"],
    authorName: "JKExamHub Academic Team",
    seoTitle: "JKSSB Previous Year Question Papers PDF (2021–2026) – Solved Booklets",
    seoDescription: "Download JKSSB Previous Year Papers PDF with answers for Patwari, FAA, Junior Assistant, Police Constable & JE Civil.",
    contentHtml: `<p>Practicing authentic <strong>JKSSB Previous Year Question Papers (PYQs)</strong> reveals exact difficulty calibration, recurring J&amp;K GK themes, and time-management pacing under negative marking.</p>`,
    seedPdf: {
      fileName: "jkssb-pyq-compendium-sample.pdf",
      title: "JKSSB Previous Year Solved Questions Compendium",
      kind: "pyq_paper",
      lines: [
        "JKSSB PYQ Highlights & Sample Practice Questions",
        "Q1. Which spring is the source of River Jhelum? Ans: Verinag Spring",
        "Q2. Who built the Martand Sun Temple? Ans: Lalitaditya Muktapida",
        "Q3. Default file extension of MS Excel 2019/365 workbook? Ans: .xlsx",
      ],
    },
  },
  {
    boardSlug: "jkssb",
    slug: "jkssb-results-merit-lists-2026-junior-assistant-constable",
    title: "JKSSB Results & Selection Lists 2026: Junior Assistant, JE Civil & Constable Scorecards",
    subtitle: "Direct links to provisional selection lists, document verification (DV) schedules, and category cutoffs.",
    excerpt: "Check latest JKSSB 2026 Results, Provisional Selection Lists, Scorecards, and Document Verification (DV) schedules for Junior Assistant, Constable & JE posts.",
    type: "result",
    category: "Results & DV",
    status: "published",
    examStatus: "active",
    isFeatured: false,
    officialUrl: "https://jkssb.nic.in/WhatsNew.html",
    coverImage: "/images/covers/jkssb-cover.svg",
    tables: [
      {
        title: "Document Verification (DV) Mandatory Checklist",
        columns: ["Document", "Important Check"],
        rows: [
          ["Online Application Printout", "Verify Advt No. & Item No."],
          ["J&K Domicile Certificate", "Issued before cut-off date by competent Tehsildar"],
          ["Academic Marks Cards & Degree", "Provisional/Original Degree + 10th DOB Proof"],
          ["Reservation Category Certificate", "Valid RBA / SC / ST / EWS / OBC / ALC-IB on cut-off date"],
        ],
      },
    ],
    faqs: [
      {
        question: "What happens if a candidate misses the scheduled JKSSB Document Verification date?",
        answer: "JKSSB usually issues one final supplementary DV notice for absentees with valid reasons; missing that forfeits candidature.",
      },
    ],
    tags: ["JKSSB Result 2026", "Merit List", "Document Verification"],
    authorName: "JKExamHub Results Desk",
    seoTitle: "JKSSB Results & Selection Lists 2026 PDF – Merit Lists & DV Schedule",
    seoDescription: "Latest JKSSB 2026 selection lists, scorecards, cutoffs, and document verification schedules.",
    contentHtml: `<p>Track newly published <strong>JKSSB Scorecards, Provisional Selection Lists, and Document Verification (DV) schedules</strong> with category-wise merit checks.</p>`,
    seedPdf: {
      fileName: "jkssb-dv-checklist-2026.pdf",
      title: "JKSSB Document Verification (DV) Checklist 2026",
      kind: "official_pdf",
      lines: [
        "JKSSB Document Verification Mandatory Checklist",
        "1. Printed Application Form & Fee Receipt",
        "2. Matriculation Certificate (DOB Proof) & All Qualifying Marks Cards",
        "3. J&K Domicile Certificate & Valid Reservation Certificate (if claimed)",
      ],
    },
  },
  {
    boardSlug: "jkssb",
    slug: "jkssb-answer-keys-admit-cards-2026-tracker",
    title: "JKSSB & J&K High Court Answer Keys + Admit Cards 2026: Download & Objection Guide",
    subtitle: "Step-by-step instructions for downloading OMR/CBT provisional answer keys and challenging questions within deadline.",
    excerpt: "Download JKSSB & J&K High Court Provisional Answer Keys and Admit Cards 2026. Check how to file objections online and calculate normalized marks.",
    type: "answer_key",
    category: "Answer Keys & Admit Cards",
    status: "published",
    examStatus: "active",
    isFeatured: false,
    officialUrl: "https://jkssb.nic.in/",
    coverImage: "/images/covers/jkssb-cover.svg",
    tables: [
      {
        title: "Objection & Marks Calculation Formula",
        columns: ["Metric", "Formula / Rule"],
        rows: [
          ["Raw Score", "(Correct × +1.0) − (Incorrect × 0.25)"],
          ["Objection Window", "Usually 3–5 days from Provisional Key release"],
          ["Accepted Proof", "Standard NCERT / Official Textbook / Govt Portal Citation"],
        ],
      },
    ],
    faqs: [
      {
        question: "Is the objection fee refunded if a challenge is accepted?",
        answer: "Per standard board rules, if an objection to a provisional answer key is upheld by the expert panel, the fee for that accepted question is typically refunded or adjusted.",
      },
    ],
    tags: ["Answer Key", "Admit Card 2026", "OMR Instructions"],
    authorName: "JKExamHub Exam Desk",
    seoTitle: "JKSSB & JK High Court Answer Keys + Admit Cards 2026 – Download & Object",
    seoDescription: "Check JKSSB & J&K High Court provisional answer keys, admit card download portals, and online objection rules.",
    contentHtml: `<p>Immediately after every OMR or CBT examination, boards release provisional answer keys for a brief 3-to-5 day representation window. Use valid NCERT/official textbooks when filing online challenges.</p>`,
    seedPdf: {
      fileName: "jkssb-omr-instructions-2026.pdf",
      title: "OMR Exam & Answer Key Objection Guidelines 2026",
      kind: "admit_card",
      lines: [
        "Exam Day OMR & Answer Key Representation Guidelines",
        "Carry printed Admit Card + Original Photo ID (Aadhaar/EPIC/DL)",
        "Use blue/black ballpoint pen only; avoid double-bubbling on OMR",
        "Submit Answer Key objections with valid textbook citations within 72 hours",
      ],
    },
  },
];

export const SEED_MOCK_TESTS: Array<
  Omit<MockTest, "id" | "boardId" | "boardSlug" | "boardShortName" | "attemptsCount" | "createdAt" | "updatedAt" | "questionCount" | "questions"> & {
    boardSlug: string;
    questions: Array<{
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
      subject: string;
    }>;
  }
> = [
  {
    boardSlug: "jkssb",
    slug: "jkssb-patwari-and-jk-gk-full-practice-test-1",
    title: "JKSSB Patwari & J&K General Knowledge Exam Simulator (Mock Test 1)",
    description: "Exam-calibrated 10-question timed practice set covering J&K Geography, History, Computers, Reasoning & English with -0.25 negative marking.",
    durationMinutes: 12,
    totalMarks: 10,
    negativeMarking: 0.25,
    difficulty: "Exam-Level",
    isPublished: true,
    questions: [
      {
        subject: "J&K Geography",
        question: "Which spring in Anantnag district is the primary origin of the River Jhelum (Vitasta)?",
        options: ["Chashme Shahi", "Verinag Spring", "Kokernag Spring", "Achabal Spring"],
        correctIndex: 1,
        explanation: "River Jhelum rises from the Verinag Spring situated at the foot of the Pir Panjal range in Anantnag district.",
      },
      {
        subject: "J&K History",
        question: "Who founded the Martand Sun Temple near Anantnag in Kashmir?",
        options: ["Avantivarman", "Lalitaditya Muktapida", "Zain-ul-Abidin", "Durlabhavardhana"],
        correctIndex: 1,
        explanation: "Lalitaditya Muktapida of the Karkota Dynasty constructed the Martand Sun Temple in the 8th century CE.",
      },
      {
        subject: "J&K Polity",
        question: "On which date did the Jammu and Kashmir Reorganisation Act, 2019 officially come into force?",
        options: ["5 August 2019", "9 August 2019", "31 October 2019", "1 January 2020"],
        correctIndex: 2,
        explanation: "Though Presidential assent was given on 9 August 2019, the Appointed Day was 31 October 2019.",
      },
      {
        subject: "Computers",
        question: "In MS Excel, which shortcut key inserts a new worksheet inside the active workbook?",
        options: ["Ctrl + N", "Shift + F11", "Alt + F4", "Ctrl + Shift + L"],
        correctIndex: 1,
        explanation: "Shift + F11 (or Alt + Shift + F1) inserts a new worksheet; Ctrl + N opens a brand-new workbook.",
      },
      {
        subject: "Computers",
        question: "Which memory type loses all stored data when electrical power is switched off?",
        options: ["EEPROM", "ROM", "RAM", "Flash SSD"],
        correctIndex: 2,
        explanation: "RAM (Random Access Memory) is volatile memory, whereas ROM, EEPROM, and Flash SSD are non-volatile.",
      },
      {
        subject: "J&K Geography",
        question: "Which mountain pass connects Shopian in Kashmir Valley with Poonch along the historic Mughal Road?",
        options: ["Zoji La", "Banihal Pass", "Pir Panjal Pass (Peer Ki Gali)", "Sinthan Top"],
        correctIndex: 2,
        explanation: "Peer Ki Gali (Pir Panjal Pass) at ~3,490 m connects Shopian with Rajouri/Poonch via the Mughal Road.",
      },
      {
        subject: "Arithmetic & Reasoning",
        question: "A rectangle has a length of 14 m and a width of 6 m. If both dimensions are increased by 50%, what is the new area?",
        options: ["126 m²", "168 m²", "189 m²", "210 m²"],
        correctIndex: 2,
        explanation: "Original area = 84 m². New dimensions = 21 m × 9 m = 189 m² (which is 84 × 1.5 × 1.5).",
      },
      {
        subject: "General English",
        question: "Choose the correct passive voice for: 'The clerk has dispatched the official notice.'",
        options: [
          "The official notice was dispatched by the clerk.",
          "The official notice has been dispatched by the clerk.",
          "The official notice had been dispatched by the clerk.",
          "The official notice is being dispatched by the clerk.",
        ],
        correctIndex: 1,
        explanation: "Present perfect active ('has dispatched') transforms into 'has been dispatched' in passive voice.",
      },
      {
        subject: "J&K Ramsar Sites",
        question: "Which twin lakes in Jammu Division are jointly designated as a Ramsar Wetland of International Importance?",
        options: [
          "Dal & Nigeen",
          "Wular & Manasbal",
          "Surinsar & Mansar",
          "Sanaser & Patnitop",
        ],
        correctIndex: 2,
        explanation: "Surinsar-Mansar Lakes near Jammu/Samba were designated as a Ramsar Site in 2005.",
      },
      {
        subject: "Reasoning",
        question: "Find the next term in the series: 7, 14, 28, 56, ?",
        options: ["84", "98", "112", "124"],
        correctIndex: 2,
        explanation: "Each number doubles the previous term: 56 × 2 = 112.",
      },
    ],
  },
  {
    boardSlug: "jkpsc",
    slug: "jkpsc-jkas-prelims-gs-practice-mock-1",
    title: "JKPSC JKAS Prelims GS Paper-I Practice Test (Mock 1)",
    description: "Conceptual UPSC/JKAS-level MCQs on Indian Polity, J&K Economy, Environment & Modern History with -0.33 negative marking.",
    durationMinutes: 15,
    totalMarks: 10,
    negativeMarking: 0.33,
    difficulty: "Exam-Level",
    isPublished: true,
    questions: [
      {
        subject: "Indian Polity",
        question: "Which Schedule of the Indian Constitution deals with the allocation of seats in the Rajya Sabha?",
        options: ["Third Schedule", "Fourth Schedule", "Seventh Schedule", "Tenth Schedule"],
        correctIndex: 1,
        explanation: "The Fourth Schedule specifies seat allocation across States and Union Territories in the Council of States (Rajya Sabha).",
      },
      {
        subject: "J&K Economy",
        question: "Karewa soil formations in the Kashmir Valley are especially famous for cultivating which GI-tagged crop?",
        options: ["Basmati Rice", "Kashmir Saffron", "Cardamom", "Rajma"],
        correctIndex: 1,
        explanation: "Pampore's Karewa tablelands provide ideal well-drained alluvial-lacustrine soil for GI-tagged Kashmir Saffron.",
      },
      {
        subject: "Environment",
        question: "Dachigam National Park near Srinagar is world-renowned as the last viable habitat of which critically endangered species?",
        options: ["Snow Leopard", "Hangul (Kashmir Stag)", "Markhor", "Black-necked Crane"],
        correctIndex: 1,
        explanation: "Dachigam National Park protects the Hangul (Cervus hanglu hanglu), the UT animal of Jammu & Kashmir.",
      },
      {
        subject: "Hydrology",
        question: "Under the Indus Waters Treaty (1960), which three western rivers were allocated primarily to Pakistan with limited non-consumptive use for India?",
        options: [
          "Sutlej, Beas, Ravi",
          "Indus, Jhelum, Chenab",
          "Jhelum, Chenab, Ravi",
          "Indus, Beas, Tawi",
        ],
        correctIndex: 1,
        explanation: "Western rivers (Indus, Jhelum, Chenab) vs Eastern rivers (Ravi, Beas, Sutlej).",
      },
      {
        subject: "Modern History",
        question: "The Treaty of Amritsar (1846) was signed between the British East India Company and which Dogra ruler?",
        options: ["Maharaja Ranbir Singh", "Maharaja Gulab Singh", "Maharaja Hari Singh", "Maharaja Pratap Singh"],
        correctIndex: 1,
        explanation: "Signed on 16 March 1846 between the British and Maharaja Gulab Singh.",
      },
    ],
  },
  {
    boardSlug: "jkbopee",
    slug: "jkbopee-bsc-nursing-jkcet-science-mock-1",
    title: "JKBOPEE B.Sc. Nursing & JKCET Core Science Mock Test 1",
    description: "High-yield NCERT Class 11 & 12 Physics, Chemistry & Biology practice test calibrated to JKBOPEE entrance pattern.",
    durationMinutes: 10,
    totalMarks: 5,
    negativeMarking: 0.25,
    difficulty: "Moderate",
    isPublished: true,
    questions: [
      {
        subject: "Physics",
        question: "What is the SI unit of magnetic flux?",
        options: ["Tesla", "Weber", "Henry", "Gauss"],
        correctIndex: 1,
        explanation: "Magnetic flux is measured in Weber (Wb), while magnetic flux density is Tesla (Wb/m²).",
      },
      {
        subject: "Chemistry",
        question: "Which hybridization state is exhibited by the carbon atoms in ethyne (C₂H₂)?",
        options: ["sp³", "sp²", "sp", "dsp²"],
        correctIndex: 2,
        explanation: "Each carbon atom in acetylene/ethyne has one triple bond and one single bond, corresponding to sp hybridization.",
      },
      {
        subject: "Biology",
        question: "Which organelle is known as the powerhouse of the cell due to ATP synthesis via oxidative phosphorylation?",
        options: ["Golgi Apparatus", "Ribosome", "Mitochondria", "Lysosome"],
        correctIndex: 2,
        explanation: "Mitochondria generate most of the cell's supply of adenosine triphosphate (ATP).",
      },
      {
        subject: "Physics",
        question: "A concave mirror forms a virtual, erect, and magnified image when the object is placed:",
        options: [
          "At infinity",
          "Between C and F",
          "Between Focus (F) and Pole (P)",
          "Beyond Centre of Curvature (C)",
        ],
        correctIndex: 2,
        explanation: "Placing an object between the pole P and principal focus F of a concave mirror produces a virtual, erect, enlarged image.",
      },
      {
        subject: "Chemistry",
        question: "What is the pH of a neutral aqueous solution at 25°C (298 K)?",
        options: ["0", "5.5", "7.0", "14.0"],
        correctIndex: 2,
        explanation: "At 298 K, Kw = 10⁻¹⁴, so pure neutral water has [H⁺] = 10⁻⁷ M, giving pH = 7.0.",
      },
    ],
  },
];
