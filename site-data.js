/* =====================================================
   SITE DATA — default content for Isaac Obiri's portfolio.
   The public pages (index.html, cv.html, project.html) and
   the admin page (admin.html) all read from this. Edits
   made in the admin page are saved to localStorage under
   "portfolio-content" and merged over these defaults.
   ===================================================== */

const CONTENT_VERSION = "v1";

/* Optimized WebP images (converted from images/ originals,
   kept in images/opt/). Originals remain in images/. */
const IMAGE_LIBRARY = [
  "images/opt/1646155853534.webp",
  "images/opt/BOD.webp",
  "images/opt/Economics-Boards-Inauguration-2.webp",
  "images/opt/GSA_-2-2048x1153.webp",
  "images/opt/Ghana-Shippers-Authority.webp",
  "images/opt/IMG_20250202_095443_931.webp",
  "images/opt/Meeting.webp",
  "images/opt/Screenshot (146).webp",
  "images/opt/TAO_2128-1024x683.webp",
  "images/opt/TTU_logo.webp",
  "images/opt/WhatsApp Image 2025-05-21 at 15.45.31_af50a291.webp",
  "images/opt/edit.webp",
  "images/opt/fam.webp",
  "images/opt/family1.webp",
  "images/opt/family2.webp",
  "images/opt/family3.webp",
  "images/opt/friends.webp",
  "images/opt/friends2.webp",
  "images/opt/ghana-chamber-of-shipping.webp",
  "images/opt/image-34.webp",
  "images/opt/kumasi.webp",
  "images/opt/obiri.webp",
  "images/opt/people.webp",
  "images/opt/photo1.webp",
  "images/opt/photo2.webp",
  "images/opt/predict.webp",
  "images/opt/predictpro.webp",
  "images/opt/profile.webp",
  "images/opt/profile2.webp",
  "images/opt/pro.webp",
  "images/opt/shipperstowers1.webp",
  "images/opt/statistics.webp",
  "images/opt/studygroup1.webp",
  "images/opt/studygroup2.webp",
  "images/opt/tamale.webp",
  "images/opt/team1.webp",
  "images/opt/team3.webp",
  "images/opt/tema.webp",
  "images/opt/workshop1.webp",
  "images/opt/workshop2.webp"
];

const DEFAULT_DATA = {
  meta: {
    siteTitle: "Isaac Obiri — Software Developer & IT Student",
    tagline: "BTech Information Technology Student",
    analytics: "",
    siteUrl: ""
  },
  profile: {
    name: "Isaac Obiri",
    jobTitle: "Aspiring Software Developer & IT Support Engineer",
    availability: "Open to internships, attachments & junior developer roles",
    photo: "images/opt/obiri.webp",
    linkedinUrl: "https://www.linkedin.com/in/",
    studentId: "BC/ITD/24/126",
    logo: "images/opt/TTU_logo.webp",
    heroSlides: [
      "images/opt/TAO_2128-1024x683.webp",
      "images/opt/Meeting.webp",
      "images/opt/Economics-Boards-Inauguration-2.webp"
    ],
    intro: "Driven BTech Information Technology student focused on building practical software, learning modern web technologies, and contributing positively to my community through volunteer work. Seeking hands-on experience in software development and cloud technologies to grow into a reliable engineer.",
    email: "Obiriisaac116@gmail.com",
    phone: "+233 24 000 0000",
    location: "Takoradi, Ghana"
  },
  contact: {
    formEndpoint: ""
  },
  strengths: [
    "Practical web development with HTML, CSS & JavaScript",
    "Solid grounding in C++, databases & computer hardware",
    "Proven leadership — class rep, volunteer team lead",
    "Reliable communicator with real internship experience"
  ],
  courses: [
    "Database Concepts",
    "Digital Electronics",
    "Programming with C++",
    "Accounting",
    "Communication Skills",
    "Computer Hardware",
    "Web Technologies",
    "Mini Project 1",
    "Industrial Attachment 1"
  ],
  calendar: [
    { date: "Aug 15, 2025", activity: "Project submission (Presentation) — Graphics Calculator" },
    { date: "Sep 01, 2025", activity: "Mini project submission" },
    { date: "Aug 25 – Oct 8, 2025", activity: "Internship" },
    { date: "Oct 10, 2025", activity: "Submission of logbooks & attachment report" }
  ],
  testimonials: [
    { name: "Mrs. A. A.", photo: "images/opt/family1.webp", text: "Isaac is punctual and completes tasks to a high standard. Very collaborative." },
    { name: "Ms. E. T.", photo: "images/opt/profile2.webp", text: "Shows initiative and learns quickly — great for team projects." },
    { name: "Dr. J. O.", photo: "images/opt/pro.webp", text: "Dependable, focused and always willing to help others." }
  ],
  about: {
    education: [
      { level: "Crèche", school: "BrightBeginnings", year: "2006" },
      { level: "Primary", school: "Morning Star Primary", year: "2012" },
      { level: "JHS", school: "Morning Star JHS", year: "2015" },
      { level: "SHS", school: "NIFA SHS", year: "2018" },
      { level: "Higher", school: "Takoradi Technical University — BTech IT", year: "Expected 2026" }
    ],
    experience: [
      { role: "Intern — Burma Camp", period: "Aug 2024 — Oct 2024", detail: "Assisted in frontend development, wrote documentation and also assisted with data entry." }
    ],
    seminars: [
      { title: "Tech Youth Summit", place: "Takoradi", duration: "2 days", year: "Jul 2023" },
      { title: "Database Workshop", place: "Accra", duration: "1 day", year: "Mar 2024" }
    ],
    leadership: [
      { role: "Class Representative — BTech IT", period: "2023 — Present" },
      { role: "Volunteer Team Lead — Community Clean-Up", period: "Aug 2022" }
    ],
    community: "Organized weekend coding classes for junior students at the local library (2022 — present). Participated in community health awareness campaigns.",
    hobbies: "Coding, chess, football, photography.",
    aspiration: "To become a full-stack developer and contribute to open-source projects and community education."
  },
  skills: [
    { name: "HTML & CSS", level: 85 },
    { name: "JavaScript", level: 75 },
    { name: "C++", level: 70 },
    { name: "Databases (SQL)", level: 72 },
    { name: "Computer Hardware", level: 80 },
    { name: "Web Technologies", level: 78 }
  ],
  projects: [
    {
      title: "Graphics Calculator",
      image: "images/opt/predictpro.webp",
      description: "Mini project — a calculator application with plotting features, built for the semester project presentation.",
      link: "",
      demo: "",
      caseStudy: { problem: "", approach: "", tech: "", learnings: "" }
    },
    {
      title: "Prediction Model",
      image: "images/opt/predict.webp",
      description: "A data prediction project exploring basic statistical modelling and visualization.",
      link: "",
      demo: "",
      caseStudy: { problem: "", approach: "", tech: "", learnings: "" }
    },
    {
      title: "Data Visualization Dashboard",
      image: "images/opt/statistics.webp",
      description: "Dashboard presenting regional statistics with interactive charts.",
      link: "",
      demo: "",
      caseStudy: { problem: "", approach: "", tech: "", learnings: "" }
    }
  ],
  references: [
    { name: "Mrs. Ama Arthur", role: "Lecturer — TTU", phone: "+233 24 000 0000", email: "Ama@gmail.com", photo: "images/opt/family1.webp" },
    { name: "Ms. Evelyn T.", role: "Supervisor — Burma Camp", phone: "+233 24 111 1111", email: "evelyn@gmail.com", photo: "images/opt/profile2.webp" },
    { name: "Dr. Josephina O.", role: "Community Lead", phone: "+233 24 222 2222", email: "joseph@gmail.com", photo: "images/opt/pro.webp" }
  ],
  gallery: [
    { caption: "Family", images: ["images/opt/family1.webp", "images/opt/family2.webp", "images/opt/family3.webp"] },
    { caption: "Friends", images: ["images/opt/friends.webp", "images/opt/friends2.webp", "images/opt/WhatsApp Image 2025-05-21 at 15.45.31_af50a291.webp"] },
    { caption: "Study group", images: ["images/opt/studygroup1.webp", "images/opt/studygroup2.webp", "images/opt/team1.webp"] },
    { caption: "Events", images: ["images/opt/TAO_2128-1024x683.webp", "images/opt/Economics-Boards-Inauguration-2.webp", "images/opt/Meeting.webp"] },
    { caption: "Coding workshop", images: ["images/opt/workshop1.webp", "images/opt/workshop2.webp", "images/opt/team3.webp"] },
    { caption: "Photography practice", images: ["images/opt/photo1.webp", "images/opt/photo2.webp", "images/opt/1646155853534.webp"] }
  ],
  documents: [
    { title: "Admission letter (TTU)", file: "documents/letter.pdf" },
    { title: "Student ID", file: "documents/ID.pdf" },
    { title: "End of First Semester Results (2024)", file: "documents/results.pdf" }
  ],
  socials: {
    github: "https://github.com/",
    linkedin: "https://www.linkedin.com/",
    x: "https://x.com/",
    githubIcon: "images/opt/github.webp",
    linkedinIcon: "images/opt/linkedin.webp",
    xIcon: "images/opt/twitter-x-new-logo-round-icon-png-11692480241tdbz6jparr.webp",
    gmailIcon: "images/opt/gmail .webp"
  }
};

/* ------- shared helpers (used by all pages) ------- */

function deepMerge(base, override) {
  if (Array.isArray(base)) return Array.isArray(override) ? override : base;
  if (typeof base !== "object" || base === null) return override !== undefined ? override : base;
  const out = { ...base };
  if (override && typeof override === "object") {
    for (const k of Object.keys(override)) {
      out[k] = deepMerge(base[k], override[k]);
    }
  }
  return out;
}

function loadSiteData() {
  let override = null;
  try {
    override = JSON.parse(localStorage.getItem("portfolio-content") || "null");
  } catch (e) { override = null; }
  // Only accept overrides saved against the current published version.
  if (override && (override.__version === CONTENT_VERSION || !override.__version)) {
    const merged = deepMerge(DEFAULT_DATA, override);
    // Single source of truth for the photo: profile.photo wins everywhere.
    if (merged.profile && merged.profile.photo) merged.about = { ...(merged.about || {}) };
    return merged;
  }
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function saveSiteData(data) {
  localStorage.setItem("portfolio-content", JSON.stringify({ ...data, __version: CONTENT_VERSION }));
}
