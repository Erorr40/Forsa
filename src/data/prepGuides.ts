import type { Opportunity, PrepGuide, PrepGuideKind, School, University } from "../types/index.ts";

export const categoryPrepGuides: Record<PrepGuideKind, PrepGuide> = {
  scholarships: {
    id: "guide-scholarships",
    kind: "scholarships",
    title: "Scholarships Acceptance & Prep Guide",
    subtitle: "What scholarship committees look for, key subjects to master, and free prep resources.",
    overview:
      "Competitive scholarships evaluate academic strength, English or program language readiness, extracurricular impact, and a clear personal motivation story. Preparing your core subjects and portfolio early raises your acceptance odds dramatically.",
    acceptanceSteps: [
      "Build a strong academic transcript in your core STEM, Medicine, or Business subjects (aim for top 10–15% / GPA 3.2+).",
      "Prepare your language proof early (IELTS 6.0–6.5+, TOEFL iBT, or Duolingo English Test for international tracks).",
      "Craft a clear Personal Statement / Motivation Letter explaining why you chose your major, your past projects, and your future impact.",
      "Collect 2 strong recommendation letters from teachers, mentors, or project supervisors who know your work.",
      "Attach verified certificates from competitions (ISEF, Fanni Mobtaker, hackathons) or volunteering to stand out.",
    ],
    requiredSubjects: [
      {
        name: "Mathematics (Algebra, Calculus & Probability)",
        level: "Strong Foundation (85%+ / High School Honors)",
        why: "Tested in almost every Engineering, CS, AI, Economics, and Olympiad scholarship exam.",
      },
      {
        name: "Physics & Chemistry",
        level: "Core Scientific Mastery",
        why: "Essential for STEM, Engineering, Nanotechnology, and Medical scholarship tracks.",
      },
      {
        name: "Academic English (Reading, Writing & Speaking)",
        level: "B2–C1 (IELTS 6.0–6.5+)",
        why: "Needed for motivation essays, scholarship interviews, and English-taught degrees abroad or in Egypt.",
      },
      {
        name: "Computer Science & Problem Solving",
        level: "Intro Programming & Logic",
        why: "Gives a major edge in AI, Data Science, Tech Olympiads, and interdisciplinary STEM scholarships.",
      },
      {
        name: "Biology (for Medical / Biotech Tracks)",
        level: "Core Pre-Med Level",
        why: "Required for Medicine, Pharmacy, Biomedical Sciences, and Clinical scholarship tracks.",
      },
    ],
    resources: [
      {
        title: "IELTS Advantage — Complete IELTS Writing & Speaking Prep",
        type: "youtube",
        provider: "YouTube · IELTS Advantage",
        durationOrFormat: "Video Playlists",
        description: "Step-by-step Band 7+ strategies for Academic Writing Task 1 & 2 and Speaking interviews.",
        url: "https://www.youtube.com/@ieltsadvantage",
      },
      {
        title: "How to Write a Winning Scholarship Motivation Letter",
        type: "youtube",
        provider: "YouTube · Scholarship Guides",
        durationOrFormat: "Curated Videos",
        description: "Real examples and structure breakdowns for personal statements and scholarship essays.",
        url: "https://www.youtube.com/results?search_query=how+to+write+a+winning+scholarship+motivation+letter",
      },
      {
        title: "Khan Academy — Mathematics (Algebra to Calculus)",
        type: "course",
        provider: "Khan Academy",
        durationOrFormat: "Free Self-Paced Course",
        description: "Master every math topic required for university entrance tests and scholarship Olympiads.",
        url: "https://www.khanacademy.org/math",
      },
      {
        title: "Khan Academy — Physics, Chemistry & Biology",
        type: "course",
        provider: "Khan Academy",
        durationOrFormat: "Free Self-Paced Course",
        description: "Structured science lessons with practice quizzes to boost STEM and Pre-Med readiness.",
        url: "https://www.khanacademy.org/science",
      },
      {
        title: "Academic English & Essay Writing Specialization",
        type: "course",
        provider: "Coursera",
        durationOrFormat: "Online Course (Audit Free)",
        description: "Strengthen academic writing structure, grammar, and clear argumentation for essays.",
        url: "https://www.coursera.org/learn/academic-english-writing",
      },
    ],
  },

  universities: {
    id: "guide-universities",
    kind: "universities",
    title: "Universities Admission & Acceptance Guide",
    subtitle: "How Egyptian Government, National (Ahlaya), Private & International universities admit students.",
    overview:
      "Getting into your target university depends on two tracks: meeting the academic grade cutoff (Tansik or Private/Ahlaya minimum) AND passing university-specific Math, English, Logic/IQ placement exams and interviews.",
    acceptanceSteps: [
      "Check the exact cutoff and equivalency rules for your certificate (Thanaweya Amma, STEM, IATS, American Diploma, IG, or IB).",
      "Register early for university entrance & placement tests (English, Math, Logic/IQ, or Applied Arts aptitude tests).",
      "Prepare required official documents ahead of time (stamped transcript, birth certificate, National ID, photos).",
      "Apply for university merit and STEM/top-achiever scholarships in parallel before early deadlines close.",
      "Practice a crisp 3–5 minute personal interview answer covering why you picked the faculty and your goals.",
    ],
    requiredSubjects: [
      {
        name: "Mathematics & Analytical Logic",
        level: "Pre-Calculus / Calculus & Problem Solving",
        why: "Core admission requirement for Engineering, Computers & AI, and Business faculties.",
      },
      {
        name: "Physics & Chemistry / Biology",
        level: "High School Science Track",
        why: "Determines eligibility for Engineering (Physics/Math) and Medicine/Pharmacy (Biology/Chemistry).",
      },
      {
        name: "Academic English & Comprehension",
        level: "B2+ (IELTS 6.0 / TOEFL / University Placement)",
        why: "Required by GUC, AUC, Zewail City, Nile University, E-JUST, and English credit-hour sections.",
      },
      {
        name: "Programming & Computational Thinking",
        level: "Beginner to Intermediate",
        why: "Helps you pass CS/AI placement assessments and excel in your first university semester.",
      },
    ],
    resources: [
      {
        title: "Harvard CS50x — Introduction to Computer Science",
        type: "course",
        provider: "Harvard / edX",
        durationOrFormat: "Free Online Course",
        description: "The gold-standard intro course for students targeting Computers, AI, or Software Engineering.",
        url: "https://cs50.harvard.edu/x/",
      },
      {
        title: "Khan Academy — Digital SAT Math & Reading/Writing",
        type: "course",
        provider: "Khan Academy",
        durationOrFormat: "Free Official Prep",
        description: "Essential practice for American Diploma, AUC, and English/Math university placement tests.",
        url: "https://www.khanacademy.org/test-prep/digital-sat",
      },
      {
        title: "3Blue1Brown — Essence of Calculus & Linear Algebra",
        type: "youtube",
        provider: "YouTube · 3Blue1Brown",
        durationOrFormat: "YouTube Series",
        description: "Visual intuition for university-level math used across Engineering and AI.",
        url: "https://www.youtube.com/@3blue1brown",
      },
      {
        title: "University Admission Interview Preparation Tips",
        type: "youtube",
        provider: "YouTube · Interview Prep",
        durationOrFormat: "Curated Videos",
        description: "How to answer 'Why this major?' and stand out in Zewail, E-JUST, and private university interviews.",
        url: "https://www.youtube.com/results?search_query=university+admission+interview+preparation+tips",
      },
      {
        title: "Learning How to Learn — University Study Mastery",
        type: "course",
        provider: "Coursera",
        durationOrFormat: "Free-to-Audit Course",
        description: "Evidence-based study techniques to handle heavy Engineering, CS, and Medical workloads.",
        url: "https://www.coursera.org/learn/learning-how-to-learn",
      },
    ],
  },

  competitions: {
    id: "guide-competitions",
    kind: "competitions",
    title: "Competitions Winning & Acceptance Guide",
    subtitle: "How to qualify, build a winning project or prototype, and impress competition judges.",
    overview:
      "Competitions like ISEF Egypt, Fanni Mobtaker, and Hackathons reward clear problem framing, real working prototypes or data-backed experiments, and concise storytelling during judging.",
    acceptanceSteps: [
      "Identify a real, measurable problem in technology, industry, health, or sustainability instead of a vague idea.",
      "Read the competition rules and safety/ethics forms carefully (e.g., ISEF forms or hackathon submission guidelines) before building.",
      "Keep a structured engineering logbook, GitHub repo, or experiment dataset showing iterations and testing results.",
      "Build a working MVP, hardware prototype, or testable model early — judges heavily favor working demos over slides.",
      "Rehearse a 3–5 minute pitch clearly explaining Problem -> Solution -> Evidence/Results -> Impact.",
    ],
    requiredSubjects: [
      {
        name: "Scientific Research & Experimental Design",
        level: "Hypothesis, Variables & Controls",
        why: "The #1 judging criterion in ISEF Egypt and academic innovation fairs.",
      },
      {
        name: "Programming, Electronics & Prototyping",
        level: "Python / Web / Arduino / CAD",
        why: "Lets you turn ideas into real working demos in Hackathons and Fanni Mobtaker.",
      },
      {
        name: "Applied Mathematics & Data Analysis",
        level: "Statistics, Graphing & Error Analysis",
        why: "Proves your results are reliable and scientifically valid when judges ask tough questions.",
      },
      {
        name: "Presentation, Pitching & Technical English",
        level: "Clear 3–5 Min Pitch",
        why: "Strong ideas lose if judges cannot understand your methodology and impact quickly.",
      },
    ],
    resources: [
      {
        title: "ISEF Winning Science Fair Project & Research Guide",
        type: "youtube",
        provider: "YouTube · Research & ISEF",
        durationOrFormat: "Curated Videos",
        description: "How past ISEF finalists structured their research logbooks, posters, and judge pitches.",
        url: "https://www.youtube.com/results?search_query=ISEF+science+fair+winning+project+guide",
      },
      {
        title: "Hackathon Winning Pitch & Rapid Demo Guide",
        type: "youtube",
        provider: "YouTube · Hackathon Tips",
        durationOrFormat: "Curated Videos",
        description: "How to scope an MVP in 48 hours and deliver a memorable live demo.",
        url: "https://www.youtube.com/results?search_query=hackathon+winning+pitch+and+demo+guide",
      },
      {
        title: "freeCodeCamp — Full-Stack, Python & Data Science",
        type: "youtube",
        provider: "YouTube · freeCodeCamp",
        durationOrFormat: "Full Video Courses",
        description: "Hands-on coding tutorials to build competition apps, AI models, and dashboards fast.",
        url: "https://www.youtube.com/@freecodecamp",
      },
      {
        title: "Design Thinking for Innovation",
        type: "course",
        provider: "Coursera (UVA Darden)",
        durationOrFormat: "Online Course (Audit Free)",
        description: "Learn how to frame problems, test prototypes with users, and validate impact.",
        url: "https://www.coursera.org/learn/uva-darden-design-thinking-innovation",
      },
      {
        title: "Microsoft Learn — AI, Cloud & App Building Paths",
        type: "course",
        provider: "Microsoft Learn",
        durationOrFormat: "Free Interactive Labs",
        description: "Free guided modules to build and deploy AI and cloud prototypes for competitions.",
        url: "https://learn.microsoft.com/en-us/training/",
      },
    ],
  },

  schools: {
    id: "guide-schools",
    kind: "schools",
    title: "Schools Admission & Acceptance Guide",
    subtitle: "How to get accepted into IATS, American Diploma & Technical Schools — grades, tests & prep.",
    overview:
      "Top Egyptian Applied Technology Schools (IATS) and American Diploma schools evaluate your Grade 9 (Preparatory 3) total score alongside standardized Math, English, Logic/IQ, and Computer placement exams plus a personal interview.",
    acceptanceSteps: [
      "Aim for a strong Grade 9 (Preparatory 3) total score (most IATS schools require 220–255+/280 depending on the track).",
      "Apply immediately when the Ministry of Education Dual Education / IATS portal opens (usually July) and keep your governorate eligibility in mind.",
      "Prepare for the unified placement test covering English grammar/reading, Math problem solving, Arabic/IQ logic, and basic Computer literacy.",
      "Practice a short 2–3 minute personal interview explaining why you chose that technical or international track and your willingness for practical factory/lab training.",
      "For American Diploma schools, prepare official transcripts, English/Math placement assessments, and check Grade 10–12 SAT/ACT/EST counseling.",
    ],
    requiredSubjects: [
      {
        name: "Mathematics (Prep 3 Algebra, Geometry & Logic)",
        level: "85%+ Grade 9 Target",
        why: "Heavily tested in IATS placement exams (Software, Mechatronics, CNC, Energy) and American Math placement.",
      },
      {
        name: "English Language (Grammar, Reading & Speaking)",
        level: "Strong Prep 3 / B1+ Level",
        why: "IATS technical curricula and American Diploma schools teach core STEM & tech modules in English.",
      },
      {
        name: "Science & Basic Physics / Chemistry",
        level: "Core Preparatory Science",
        why: "Essential for Industrial, Renewable Energy, Pharmaceutical Equipment, and STEM/American tracks.",
      },
      {
        name: "Computer Basics & Logical Thinking (IQ)",
        level: "Intro IT & Problem Solving",
        why: "Tested in Software, AI, Telecommunications, and modern Applied Technology entry exams.",
      },
    ],
    resources: [
      {
        title: "IATS Admission Test & Interview Prep Guides",
        type: "youtube",
        provider: "YouTube · Applied Tech Prep",
        durationOrFormat: "Curated Walkthroughs",
        description: "Tips from IATS students on passing the placement exam, IQ questions, and personal interview.",
        url: "https://www.youtube.com/results?search_query=اختبارات+مدارس+التكنولوجيا+التطبيقية+والمقابلة+الشخصية",
      },
      {
        title: "Khan Academy — Pre-Algebra, Algebra & Geometry",
        type: "course",
        provider: "Khan Academy",
        durationOrFormat: "Free Self-Paced Course",
        description: "Strengthen core high-school transition math skills for IATS and American Diploma placement tests.",
        url: "https://www.khanacademy.org/math",
      },
      {
        title: "freeCodeCamp — Computer Basics, Web & Python Intro",
        type: "youtube",
        provider: "YouTube · freeCodeCamp",
        durationOrFormat: "Free Video Courses",
        description: "Build early confidence for Software, AI, and IT IATS specializations.",
        url: "https://www.youtube.com/@freecodecamp",
      },
      {
        title: "Academic English & Reading Comprehension",
        type: "course",
        provider: "Coursera",
        durationOrFormat: "Online Course (Audit Free)",
        description: "Improve English reading, vocabulary, and communication for interviews and international curricula.",
        url: "https://www.coursera.org/learn/academic-english-writing",
      },
    ],
  },
};

const opportunityGuidesById: Record<string, PrepGuide> = {
  "opp-open-doors": {
    id: "guide-opp-open-doors",
    kind: "scholarships",
    title: "How to Get Accepted: Open Doors International Scholarship",
    subtitle: "Portfolio strategy, Olympiad Round 2 subjects, and prep courses for 100% tuition-free study.",
    overview:
      "Open Doors uses a two-stage selection: Round 1 scores your academic portfolio (GPA, motivation letter, achievements), and Round 2 tests you in an online subject Olympiad tailored to your chosen track.",
    acceptanceSteps: [
      "Round 1 (Portfolio): Upload high-scoring transcripts, a focused motivation letter, and any competition/research certificates.",
      "Choose up to 2 tracks aligned with your strongest school or university subjects (e.g., Computer & Data Science, Engineering, Clinical Medicine).",
      "Round 2 (Online Olympiad Test): Practice timed problem-solving using official Open Doors demo tests before taking the proctored exam.",
      "Round 3 (PhD / Interviews if applicable): Prepare to discuss your research interests clearly in English or Russian.",
    ],
    requiredSubjects: [
      {
        name: "Mathematics (Calculus, Linear Algebra & Combinatorics)",
        level: "Olympiad / Honors Level",
        why: "Heavily weighted in Engineering, Computer Science, AI, and Economics Olympiad tracks.",
      },
      {
        name: "Physics OR Biology & Chemistry",
        level: "Strong Conceptual + Problem Solving",
        why: "Physics is key for Engineering/Applied Tech; Biology & Chemistry are essential for Clinical Medicine.",
      },
      {
        name: "Programming & Algorithms (Python / C++)",
        level: "Intermediate Problem Solving",
        why: "Core of the Computer & Data Science and Artificial Intelligence Round 2 tasks.",
      },
      {
        name: "Academic English",
        level: "B2+ Reading & Technical Comprehension",
        why: "Needed to understand Olympiad problem statements and write your Round 1 motivation essay.",
      },
    ],
    resources: [
      {
        title: "Open Doors Scholarship Preparation & Portfolio Tips",
        type: "youtube",
        provider: "YouTube · Open Doors Prep",
        durationOrFormat: "Curated Walkthroughs",
        description: "Insights from past winners on maximizing Round 1 portfolio points and passing Round 2.",
        url: "https://www.youtube.com/results?search_query=Open+Doors+Russian+Scholarship+preparation+tips",
      },
      {
        title: "MIT OpenCourseWare — Single Variable Calculus & Physics",
        type: "youtube",
        provider: "YouTube · MIT OCW",
        durationOrFormat: "University Lectures",
        description: "Deep problem-solving lectures to sharpen your Olympiad Math and Physics readiness.",
        url: "https://www.youtube.com/@MITOpenCourseWare",
      },
      {
        title: "Khan Academy — Calculus, Linear Algebra & Physics",
        type: "course",
        provider: "Khan Academy",
        durationOrFormat: "Free Self-Paced Course",
        description: "Fast topic-by-topic review with practice exercises for Round 2 Olympiad exams.",
        url: "https://www.khanacademy.org/math",
      },
      {
        title: "Harvard CS50x — Computer Science Foundations",
        type: "course",
        provider: "Harvard / edX",
        durationOrFormat: "Free Online Course",
        description: "Builds strong algorithmic thinking for Computer & Data Science track applicants.",
        url: "https://cs50.harvard.edu/x/",
      },
    ],
  },

  "opp-canada-idp": {
    id: "guide-opp-canada-idp",
    kind: "scholarships",
    title: "How to Qualify: Canada Early Application & Fee Waivers (IDP)",
    subtitle: "Academic averages, IELTS targets, and core subjects Canadian universities evaluate.",
    overview:
      "Canadian universities admit primarily on Grade 11–12 academic averages in prerequisite subjects plus verified English proficiency. Bringing complete transcripts to IDP Egypt unlocks application fee waivers and entrance scholarship reviews.",
    acceptanceSteps: [
      "Prepare official digital/printed transcripts for Grades 10–12 (or university transcripts for Master's).",
      "Hit the English threshold early (typically IELTS Academic 6.5 overall with 6.0+ per band, or TOEFL iBT 86+).",
      "Check prerequisite subjects for your target major (e.g., Advanced Math + Physics/Chemistry for Engineering).",
      "Meet an IDP counselor early to verify fee-waiver eligibility and automatic entrance scholarship tiers.",
    ],
    requiredSubjects: [
      {
        name: "Academic English (IELTS / TOEFL)",
        level: "IELTS 6.0–6.5+ (No band < 6.0)",
        why: "Mandatory for direct admission and merit entrance scholarships in Canada.",
      },
      {
        name: "Grade 12 Mathematics (Pre-Calculus & Calculus)",
        level: "85%+ Equivalent",
        why: "Prerequisite for Engineering, Computer Science, and Commerce/Business programs.",
      },
      {
        name: "Physics & Chemistry (for Engineering) / Biology (for Health)",
        level: "80–85%+ Equivalent",
        why: "Canadian admissions calculate your average across English + core science prerequisites.",
      },
    ],
    resources: [
      {
        title: "IELTS Advantage — Academic Reading, Writing & Speaking",
        type: "youtube",
        provider: "YouTube · IELTS Advantage",
        durationOrFormat: "Video Playlists",
        description: "Reach IELTS 6.5+ quickly with proven writing templates and speaking drills.",
        url: "https://www.youtube.com/@ieltsadvantage",
      },
      {
        title: "Khan Academy — Digital SAT & Pre-Calculus / Calculus",
        type: "course",
        provider: "Khan Academy",
        durationOrFormat: "Free Prep Course",
        description: "Strengthen high school math and academic reading scores before applying.",
        url: "https://www.khanacademy.org/math",
      },
      {
        title: "Academic English & Essay Writing",
        type: "course",
        provider: "Coursera",
        durationOrFormat: "Online Course (Audit Free)",
        description: "Write clear supplemental essays and statements of purpose for Canadian universities.",
        url: "https://www.coursera.org/learn/academic-english-writing",
      },
    ],
  },

  "opp-6": {
    id: "guide-opp-6",
    kind: "scholarships",
    title: "How to Win: Future Leaders Scholarship — STEM",
    subtitle: "Academic GPA, financial documentation, required STEM subjects, and interview preparation.",
    overview:
      "The Future Leaders STEM Scholarship selects Egyptian students with strong STEM grades (GPA 3.0+), clear leadership potential, and verified financial need for full 4-year tuition coverage.",
    acceptanceSteps: [
      "Maintain a minimum 3.0+ GPA (or equivalent high school STEM average) across Math, Physics, and Computing.",
      "Prepare clean, organized financial need documentation and two academic recommendation letters.",
      "Write an authentic personal statement linking your STEM passion to a concrete challenge in Egypt.",
      "Practice behavioral and technical interview questions with a mentor or classmate.",
    ],
    requiredSubjects: [
      {
        name: "Mathematics & Applied Logic",
        level: "GPA 3.0+ / High School STEM Core",
        why: "Demonstrates quantitative readiness for a 4-year university STEM degree.",
      },
      {
        name: "Physics, Chemistry & Computer Science",
        level: "Core STEM Proficiency",
        why: "Forms the bulk of your academic evaluation and technical interview discussion.",
      },
      {
        name: "Communication & Personal Statement Writing",
        level: "Clear Written & Spoken English/Arabic",
        why: "Scholarship committees weigh your leadership vision and interview clarity heavily.",
      },
    ],
    resources: [
      {
        title: "How to Write a Winning Scholarship Personal Statement",
        type: "youtube",
        provider: "YouTube · Scholarship Essays",
        durationOrFormat: "Curated Videos",
        description: "Learn how to tell your story, demonstrate financial need respectfully, and highlight STEM impact.",
        url: "https://www.youtube.com/results?search_query=how+to+write+a+winning+scholarship+motivation+letter",
      },
      {
        title: "CrashCourse — Physics, Chemistry & Computer Science",
        type: "youtube",
        provider: "YouTube · CrashCourse",
        durationOrFormat: "Video Series",
        description: "Fast, engaging refreshers across core STEM concepts before scholarship interviews.",
        url: "https://www.youtube.com/@CrashCourse",
      },
      {
        title: "Khan Academy — STEM Foundations (Math & Science)",
        type: "course",
        provider: "Khan Academy",
        durationOrFormat: "Free Self-Paced Course",
        description: "Close any gaps in calculus, physics, or chemistry to keep your GPA above 3.0.",
        url: "https://www.khanacademy.org/science",
      },
    ],
  },

  "opp-isef": {
    id: "guide-opp-isef",
    kind: "competitions",
    title: "How to Qualify & Win: ISEF Egypt",
    subtitle: "Research plan, ISEF safety forms, statistical validation, and judging pitch mastery.",
    overview:
      "To advance from Governorate fairs (like BASEF / Cairo) to National Finals and Regeneron ISEF, your project must show original scientific inquiry or engineering design, rigorous testing data, and full compliance with ISEF forms before experimentation.",
    acceptanceSteps: [
      "Complete ISEF Forms (1, 1A, 1B, and any risk/human/bio forms) BEFORE starting lab work or testing.",
      "Maintain a handwritten or dated digital Research Logbook recording every hypothesis, trial, failure, and measurement.",
      "Run repeated trials and statistical analysis (averages, standard deviation, error bars) to prove your results.",
      "Design a clean, readable scientific poster and rehearse a 5-minute judge pitch plus Q&A defense.",
    ],
    requiredSubjects: [
      {
        name: "Scientific Methodology & Experimental Design",
        level: "Independent/Dependent Variables & Controls",
        why: "Judges immediately check whether your test setup truly isolates and proves your claim.",
      },
      {
        name: "Statistics & Data Visualization",
        level: "Excel / Python / Error Analysis",
        why: "Essential for turning raw experiment numbers into convincing charts and p-values.",
      },
      {
        name: "Domain Science (Biology, Chemistry, Physics, or CS/AI)",
        level: "High School Research Depth",
        why: "You must understand the underlying theory well enough to defend it to university professors.",
      },
      {
        name: "Scientific English & Poster Presentation",
        level: "Clear Technical Pitching",
        why: "Required for writing your abstract, research paper, and competing at international ISEF.",
      },
    ],
    resources: [
      {
        title: "ISEF Winning Project Breakdown & Judge Pitch Tips",
        type: "youtube",
        provider: "YouTube · ISEF Finalists",
        durationOrFormat: "Curated Videos",
        description: "Real winning boards, research logbook examples, and how to handle tough judge questions.",
        url: "https://www.youtube.com/results?search_query=ISEF+science+fair+winning+project+guide",
      },
      {
        title: "Khan Academy — Statistics & Probability",
        type: "course",
        provider: "Khan Academy",
        durationOrFormat: "Free Self-Paced Course",
        description: "Learn mean, variance, hypothesis testing, and chart interpretation for your results section.",
        url: "https://www.khanacademy.org/math/statistics-probability",
      },
      {
        title: "Design Thinking & Engineering Prototyping",
        type: "course",
        provider: "Coursera",
        durationOrFormat: "Online Course (Audit Free)",
        description: "Great for Engineering category projects needing structured iteration and testing.",
        url: "https://www.coursera.org/learn/uva-darden-design-thinking-innovation",
      },
    ],
  },

  "opp-fanni-mobtaker": {
    id: "guide-opp-fanni-mobtaker",
    kind: "competitions",
    title: "How to Win: فني مبتكر (Fanni Mobtaker)",
    subtitle: "Prototyping, technical feasibility, green-economy alignment, and business pitch prep.",
    overview:
      "Fanni Mobtaker rewards technical and Applied Technology (IATS) teams who solve practical industrial, software, or green-economy challenges with a working prototype and a realistic startup plan.",
    acceptanceSteps: [
      "Form a balanced team of 2–5 students (technical builder + designer/researcher + presenter) with a school supervisor.",
      "Pick a concrete industry, energy, manufacturing, or smart-systems problem you can build a physical or software prototype for.",
      "Prepare a clear Bill of Materials (BOM), wiring/CAD diagram, and safety checklist early.",
      "Show how your project creates jobs, saves cost, or reduces waste using a simple Business Model Canvas.",
    ],
    requiredSubjects: [
      {
        name: "Applied Technical Track (Embedded, Software, Mechatronics, or Design)",
        level: "IATS / Technical High School Core",
        why: "Your prototype quality and technical reliability account for the largest score share.",
      },
      {
        name: "Entrepreneurship & Business Model Canvas",
        level: "Cost, Customers & Value Proposition",
        why: "Judges look for prototypes that can grow into viable Egyptian startups.",
      },
      {
        name: "Pitching & Live Demo Skills",
        level: "3–5 Min Team Presentation",
        why: "A smooth live demo and confident Q&A separate finalists from national winners.",
      },
    ],
    resources: [
      {
        title: "freeCodeCamp — Arduino, Python & Smart Systems Tutorials",
        type: "youtube",
        provider: "YouTube · freeCodeCamp",
        durationOrFormat: "Full Video Tutorials",
        description: "Learn embedded programming, IoT sensors, and software prototypes step by step.",
        url: "https://www.youtube.com/@freecodecamp",
      },
      {
        title: "How to Build & Pitch a Startup Prototype",
        type: "youtube",
        provider: "YouTube · Entrepreneurship",
        durationOrFormat: "Curated Videos",
        description: "Practical breakdown of Business Model Canvas and 3-minute competition pitches.",
        url: "https://www.youtube.com/results?search_query=business+model+canvas+and+startup+pitch+for+students",
      },
      {
        title: "Design Thinking for Innovation",
        type: "course",
        provider: "Coursera",
        durationOrFormat: "Online Course (Audit Free)",
        description: "Structure user discovery, prototyping, and value validation for your team.",
        url: "https://www.coursera.org/learn/uva-darden-design-thinking-innovation",
      },
    ],
  },
};

export function getPrepGuideForOpportunity(opp: Opportunity): PrepGuide {
  const exact = opportunityGuidesById[opp.id];
  if (exact) return exact;

  const baseKind: PrepGuideKind =
    opp.category === "scholarships" ? "scholarships" : "competitions";
  const base = categoryPrepGuides[baseKind];

  return {
    ...base,
    id: `guide-${opp.id}`,
    title: `How to Prepare & Succeed: ${opp.title}`,
    subtitle: `${opp.categoryLabel} acceptance roadmap, recommended skills, and prep resources.`,
    acceptanceSteps: [
      ...opp.eligibility.map((e) => `Verify eligibility: ${e}`),
      ...(opp.prepTips ?? []),
      ...base.acceptanceSteps.slice(0, 2),
    ],
  };
}

export function getPrepGuideForUniversity(uni: University): PrepGuide {
  const domains = uni.facultyDomains;
  const subjects = [
    {
      name: "Academic English & Placement Readiness",
      level: uni.type === "International" ? "IELTS 6.0+ / TOEFL iBT" : "B2 Placement Level",
      why: `Used in ${uni.name} admission tests and English-medium credit-hour programs.`,
    },
  ];

  if (domains.includes("Engineering") || domains.includes("Computers & AI")) {
    subjects.push({
      name: "Mathematics (Pre-Calculus, Calculus & Logic)",
      level: "Strong High School Math Score",
      why: "Core placement and admission foundation for Engineering and Computer Science.",
    });
  }
  if (domains.includes("Computers & AI")) {
    subjects.push({
      name: "Programming & Computational Thinking",
      level: "Python / C++ Basics",
      why: "Prepares you for CS/AI aptitude assessments and first-year coding labs.",
    });
  }
  if (domains.includes("Engineering")) {
    subjects.push({
      name: "Physics (Mechanics & Electricity)",
      level: "Core Science Track",
      why: "Fundamental for Electrical, Mechanical, Mechatronics, and Civil engineering tracks.",
    });
  }
  if (domains.includes("Medicine & Health")) {
    subjects.push({
      name: "Biology & Chemistry",
      level: "High School Science Mastery",
      why: "Mandatory academic foundation for Medicine, Dentistry, and Pharmacy admissions.",
    });
  }
  if (domains.includes("Business & Economics")) {
    subjects.push({
      name: "Quantitative Math & Economics Basics",
      level: "Statistics & Analytical Reading",
      why: "Supports Business, FinTech, Economics, and Political Science entrance assessments.",
    });
  }

  const base = categoryPrepGuides.universities;

  return {
    id: `guide-${uni.id}`,
    kind: "universities",
    title: `Admission & Acceptance Guide: ${uni.name}`,
    subtitle: `${uni.type} University · Key admission requirements, subjects to master, and prep courses.`,
    overview: `To secure admission (and merit scholarships) at ${uni.name}, make sure your academic grades meet the faculty threshold and prepare early for any English, Math, or aptitude placement assessments.`,
    acceptanceSteps: [
      ...uni.admissionRequirements,
      ...(uni.scholarships.length > 0
        ? [`Explore available university scholarships: ${uni.scholarships.slice(0, 2).join(", ")}.`]
        : []),
      "Prepare your official transcripts, ID/passport, and equivalency certificates ahead of the deadline.",
    ],
    requiredSubjects: subjects,
    resources: base.resources,
  };
}

export function getPrepGuideForSchool(school: School): PrepGuide {
  const joinedPrograms = school.programs.join(" ").toLowerCase();
  const isSoftware =
    joinedPrograms.includes("software") ||
    joinedPrograms.includes("ai") ||
    joinedPrograms.includes("it") ||
    joinedPrograms.includes("web") ||
    joinedPrograms.includes("cyber");
  const isIndustrialOrEnergy =
    joinedPrograms.includes("cnc") ||
    joinedPrograms.includes("mechatron") ||
    joinedPrograms.includes("robot") ||
    joinedPrograms.includes("pharma") ||
    joinedPrograms.includes("energy") ||
    joinedPrograms.includes("mainten");
  const isCommerce =
    joinedPrograms.includes("commerce") ||
    joinedPrograms.includes("retail") ||
    joinedPrograms.includes("logistics") ||
    joinedPrograms.includes("supply");

  const subjects = [
    {
      name: "English Language (Reading, Grammar & Interview Communication)",
      level: school.group === "american" ? "Strong Academic English / IELTS-Ready" : "Strong Prep 3 English",
      why: `Used in ${school.name} placement assessments and technical/international instruction.`,
    },
    {
      name: "Mathematics (Algebra, Geometry & Problem Solving)",
      level: school.requiredGrade ? `Target Prep Total: ${school.requiredGrade}` : "85%+ Grade 9 Math",
      why: "Core subject evaluated in entrance exams and technical track calculations.",
    },
  ];

  if (isSoftware) {
    subjects.push({
      name: "Computer Basics, Logic & Intro Coding",
      level: "Logical Thinking & Basic IT",
      why: `Gives you a strong edge for ${school.programs.slice(0, 2).join(" & ")} placement tests and interviews.`,
    });
  }
  if (isIndustrialOrEnergy) {
    subjects.push({
      name: "Preparatory Science (Physics, Electricity & Mechanics)",
      level: "Core Grade 9 Science",
      why: `Essential foundation for ${school.programs.slice(0, 2).join(" & ")} labs and partner factory training.`,
    });
  }
  if (isCommerce) {
    subjects.push({
      name: "Applied Math, Communication & Digital Literacy",
      level: "Customer & Analytical Aptitude",
      why: "Supports supply chain, retail operations, and modern commerce specialization interviews.",
    });
  }
  if (school.group === "american") {
    subjects.push({
      name: "Digital SAT / ACT / EST Math & Reading Prep",
      level: "High School US Diploma Track",
      why: "Builds the standardized test foundation required for university admission after Grade 12.",
    });
  }

  const base = categoryPrepGuides.schools;

  return {
    id: `guide-${school.id}`,
    kind: "schools",
    title: `Admission & Acceptance Guide: ${school.name}`,
    subtitle: `${school.type} · Required grades, subjects to focus on, and prep resources.`,
    overview: `To get accepted into ${school.name}${school.requiredGrade ? ` (target score: ${school.requiredGrade})` : ""}, combine strong school grades with focused preparation for the English, Math, and track-specific placement assessments and interview.`,
    acceptanceSteps: [
      ...school.admissionRequirements,
      ...school.steps.map((s) => `Step: ${s}`),
      `Prepare required documents early: ${school.documents.slice(0, 3).join(", ")}.`,
    ],
    requiredSubjects: subjects,
    resources: base.resources,
  };
}
