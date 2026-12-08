/* =====================================================
   SITE DATA — default content for Isaac Obiri's portfolio.
   The public page (index.html) and the admin page
   (admin.html) both read from this. Any edits made in the
   admin page are saved to localStorage under the key
   "portfolio-content" and merged over these defaults.
   ===================================================== */

const IMAGE_LIBRARY = [
  "images/1646155853534.jpeg",
  "images/BOD.jpg",
  "images/Economics-Boards-Inauguration-2.jpg",
  "images/GSA_-2-2048x1153.jpg",
  "images/Ghana-Shippers-Authority.jpg",
  "images/IMG_20250202_095443_931.jpg",
  "images/Meeting.jpeg",
  "images/OIP.webp",
  "images/Screenshot (146).png",
  "images/TAO_2128-1024x683.jpg",
  "images/TTU_logo.jpg",
  "images/WhatsApp Image 2025-05-21 at 15.45.31_af50a291.jpg",
  "images/edit.jpg",
  "images/fam.jpg",
  "images/family1.jpg",
  "images/family2.jpg",
  "images/family3.jpg",
  "images/friends.jpg",
  "images/friends2.jpg",
  "images/ghana-chamber-of-shipping.jpg",
  "images/image-34.png",
  "images/kumasi.png",
  "images/meeting.jpeg",
  "images/obiri.jpg",
  "images/people.jpeg",
  "images/photo1.jpg",
  "images/photo2.jpg",
  "images/predict.jpg",
  "images/predictpro.jpg",
  "images/profile.jpg",
  "images/profile2.jpg",
  "images/pro.jpg",
  "images/shipperstowers1.jpg",
  "images/statistics.jpeg",
  "images/studygroup1.png",
  "images/studygroup2.png",
  "images/tamale.png",
  "images/team1.png",
  "images/team3.png",
  "images/tema.jpg",
  "images/workshop1.jpg",
  "images/workshop2.jpg"
];

const DEFAULT_DATA = {
  meta: {
    siteTitle: "Isaac Obiri — Software Developer & IT Student",
    tagline: "BTech Information Technology Student",
    analytics: ""
  },
  profile: {
    name: "Isaac Obiri",
    jobTitle: "Aspiring Software Developer & IT Support Engineer",
    availability: "Open to internships, attachments & junior developer roles",
    photo: "images/obiri.jpg",
    linkedinUrl: "https://www.linkedin.com/in/",
    studentId: "BC/ITD/24/126",
    logo: "images/TTU_logo.jpg",
    heroSlides: [
      "images/TAO_2128-1024x683.jpg",
      "images/Meeting.jpeg",
      "images/Economics-Boards-Inauguration-2.jpg"
    ],
    intro: "Driven BTech Information Technology student focused on building practical software, learning modern web technologies, and contributing positively to my community through volunteer work. Seeking hands-on experience in software development and cloud technologies to grow into a reliable engineer.",
    email: "Obiriisaac116@gmail.com",
    phone: "+233 24 000 0000",
    location: "Takoradi, Ghana"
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
    { name: "Mrs. A. A.", photo: "images/ref1.jpg", text: "Isaac is punctual and completes tasks to a high standard. Very collaborative." },
    { name: "Ms. E. T.", photo: "images/family1.jpg", text: "Shows initiative and learns quickly — great for team projects." },
    { name: "Dr. J. O.", photo: "images/ref2.jpg", text: "Dependable, focused and always willing to help others." }
  ],
  about: {
    photo: "images/obiri.jpg",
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
      image: "images/predictpro.jpg",
      description: "Mini project — a calculator application with plotting features, built for the semester project presentation.",
      link: "",
      demo: "",
      caseStudy: { problem: "", approach: "", tech: "", learnings: "" }
    },
    {
      title: "Prediction Model",
      image: "images/predict.jpg",
      description: "A data prediction project exploring basic statistical modelling and visualization.",
      link: "",
      demo: "",
      caseStudy: { problem: "", approach: "", tech: "", learnings: "" }
    },
    {
      title: "Data Visualization Dashboard",
      image: "images/statistics.jpeg",
      description: "Dashboard presenting regional statistics with interactive charts.",
      link: "",
      demo: "",
      caseStudy: { problem: "", approach: "", tech: "", learnings: "" }
    }
  ],
  references: [
    { name: "Mrs. Ama Arthur", role: "Lecturer — TTU", phone: "+233 24 000 0000", email: "Ama@gmail.com", photo: "images/ref1.jpg" },
    { name: "Ms. Evelyn T.", role: "Supervisor — Burma Camp", phone: "+233 24 111 1111", email: "evelyn@gmail.com", photo: "images/family1.jpg" },
    { name: "Dr. Josephina O.", role: "Community Lead", phone: "+233 24 222 2222", email: "joseph@gmail.com", photo: "images/ref2.jpg" }
  ],
  gallery: [
    { caption: "Family", images: ["images/family1.jpg", "images/family2.jpg", "images/family3.jpg"] },
    { caption: "Friends", images: ["images/friends.jpg", "images/friends2.jpg", "images/WhatsApp Image 2025-05-21 at 15.45.31_af50a291.jpg"] },
    { caption: "Study group", images: ["images/studygroup1.png", "images/studygroup2.png", "images/team1.png"] },
    { caption: "Events", images: ["images/TAO_2128-1024x683.jpg", "images/Economics-Boards-Inauguration-2.jpg", "images/Meeting.jpeg"] },
    { caption: "Coding workshop", images: ["images/workshop1.jpg", "images/workshop2.jpg", "images/team3.png"] },
    { caption: "Photography practice", images: ["images/photo1.jpg", "images/photo2.jpg", "images/1646155853534.jpeg"] }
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
    githubIcon: "images/github.jpeg",
    linkedinIcon: "images/linkedin.jpeg",
    xIcon: "images/twitter-x-new-logo-round-icon-png-11692480241tdbz6jparr.webp",
    gmailIcon: "images/gmail .jpeg"
  }
};

/* ------- shared helpers (used by both pages) ------- */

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
  return override ? deepMerge(DEFAULT_DATA, override) : JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function saveSiteData(data) {
  localStorage.setItem("portfolio-content", JSON.stringify(data));
}
