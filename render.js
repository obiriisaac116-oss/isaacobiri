/* =====================================================
   RENDER — shared rendering helpers used by every page.
   Depends on site-data.js (loaded before this file).
   ===================================================== */

/* HTML-escape any value — assigned to window so all pages can use it */
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}
window.esc = esc;

/* Absolute URL for a (possibly relative) asset, based on meta.siteUrl */
function absUrl(path, base) {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  if (path.startsWith("data:")) return path; /* data URLs used as-is */
  const b = (base || (window.SITE && window.SITE.meta && window.SITE.meta.siteUrl) || "").replace(/\/+$/, "");
  return b ? b + "/" + String(path).replace(/^\.?\//, "") : path;
}

/* Keep editable content from turning link fields into executable URLs. */
function safeHref(value, fallback = "#") {
  const raw = String(value ?? "").trim();
  if (!raw) return fallback;
  if (/^(https?:|mailto:|tel:)/i.test(raw)) return raw;
  if (/^(\/|\.\.?\/|[a-z0-9_-]+(?:\/|$))/i.test(raw) && !/^[a-z][a-z0-9+.-]*:/i.test(raw)) return raw;
  return fallback;
}
window.safeHref = safeHref;

function isProfileLink(value) {
  if (safeHref(value) === "#") return false;
  try { return new URL(value, location.href).pathname.replace(/\/+$/, "") !== ""; }
  catch { return false; }
}

/* True if a project has any case-study content */
function hasCaseStudy(p) {
  const cs = p.caseStudy || {};
  return !!(cs.problem || cs.approach || cs.tech || cs.learnings);
}

/* Social icon links — identical markup on every page */
function socialsHTML(d) {
  const s = d.socials || {};
  const items = [];
  const svg = p => `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false">${p}</svg>`;
  const ICONS = {
    github: svg('<path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.17c-2.5.54-3.04-1.06-3.04-1.06-.41-1.05-1-1.32-1-1.32-.82-.56.06-.55.06-.55.9.06 1.38.93 1.38.93.8 1.38 2.11.98 2.62.75.08-.58.31-.98.57-1.21-2-.23-4.11-1-4.11-4.45 0-.98.35-1.79.93-2.42-.09-.23-.4-1.15.09-2.4 0 0 .76-.24 2.48.93a8.6 8.6 0 0 1 4.52 0c1.72-1.17 2.48-.93 2.48-.93.49 1.25.18 2.17.09 2.4.58.63.93 1.44.93 2.42 0 3.46-2.12 4.22-4.13 1.44.33 2.78 1.44 1.59.04 1.06.37 2.2 1.06 2.2 1.59-.1.25.05.54.04.79-.01.3.2.66.8.55A10.5 10.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/>'),
    linkedin: svg('<path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.28 2.37 4.28 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.55V9h3.57v11.45z"/>'),
    x: svg('<path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.66l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z"/>'),
    mail: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'
  };
  if (isProfileLink(s.github)) items.push(`<a href="${esc(safeHref(s.github))}" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">${ICONS.github}GitHub</a>`);
  if (isProfileLink(s.linkedin)) items.push(`<a href="${esc(safeHref(s.linkedin))}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">${ICONS.linkedin}LinkedIn</a>`);
  if (isProfileLink(s.x)) items.push(`<a href="${esc(safeHref(s.x))}" target="_blank" rel="noopener noreferrer" aria-label="X profile">${ICONS.x}X</a>`);
  if (d.profile.email) items.push(`<a href="mailto:${esc(d.profile.email)}" aria-label="Email ${esc(d.profile.name)}">${ICONS.mail}Email</a>`);
  return items.join("");
}

/* Skill chips (used by CV + project pages) */
function skillChipsHTML(d) {
  return (d.skills || []).map(s => `<span class="chip">${esc(s.name)}</span>`).join("");
}

/* ================================================================
   SEO / OG META INJECTION
   Idempotent — clears previously-injected tags before re-running.
   Accepts an optional overrides object for per-page customisation:
     { pageTitle, pageDesc, pageImage, pageUrl }
   ================================================================ */
function injectMeta(d, overrides) {
  const ov = overrides || {};

  /* Remove any tags we previously injected */
  document.querySelectorAll("[data-injected]:not([data-static])").forEach(el => el.remove());

  const m = d.meta || {};
  const defaultTitle = `${d.profile.name}${d.profile.jobTitle ? " — " + d.profile.jobTitle : ""}`;
  const title    = ov.pageTitle || m.siteTitle || defaultTitle;
  const desc     = (ov.pageDesc  || d.profile.intro || "").slice(0, 160);
  const imageRaw = ov.pageImage  || d.profile.photo || "";
  const pageUrl  = ov.pageUrl    || (m.siteUrl ? m.siteUrl.replace(/\/+$/, "") + "/" : "");
  /* Don't use data: URLs for OG images — they're too large and won't work */
  const ogImage  = imageRaw.startsWith("data:") ? "" : absUrl(imageRaw);

  document.title = title;

  const add = (attr, key, val) => {
    if (!val) return;
    /* Update the static tag when present (link previews/crawlers see it pre-JS); only create when missing */
    let tag = document.querySelector(`meta[${attr}="${key}"]`);
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute(attr, key);
      tag.setAttribute("data-injected", "1");
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", val);
  };

  add("name",     "description",       desc);
  add("property", "og:title",          title);
  add("property", "og:type",           ov.pageUrl ? "article" : "website");
  add("property", "og:description",    desc);
  if (pageUrl)  add("property", "og:url",   pageUrl);
  if (ogImage)  add("property", "og:image", ogImage);
  if (ogImage) {
    add("name", "twitter:card",        "summary_large_image");
    add("name", "twitter:title",       title);
    add("name", "twitter:description", desc);
    add("name", "twitter:image",       ogImage);
  }

  /* Canonical */
  if (pageUrl) {
    const existing = document.querySelector('link[rel="canonical"]');
    if (!existing) {
      const link = document.createElement("link");
      link.rel = "canonical";
      link.href = pageUrl;
      link.setAttribute("data-injected", "1");
      document.head.appendChild(link);
    } else {
      existing.href = pageUrl;
    }
  }

  /* JSON-LD Person schema (index only — article schema elsewhere would need more data) */
  if (!ov.pageUrl) {
    const existingLd = document.querySelector('script[type="application/ld+json"]');
    const ld = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: d.profile.name,
      jobTitle: d.profile.jobTitle || undefined,
      email: d.profile.email || undefined,
      telephone: d.profile.phone || undefined,
      address: d.profile.location ? { "@type": "PostalAddress", addressLocality: d.profile.location } : undefined,
      alumniOf: { "@type": "CollegeOrUniversity", name: "Takoradi Technical University" },
      url: m.siteUrl || undefined,
      sameAs: [d.socials.github, d.socials.linkedin, d.socials.x].filter(Boolean)
    };
    if (existingLd) {
      existingLd.textContent = JSON.stringify(ld);
    } else {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-injected", "1");
      script.textContent = JSON.stringify(ld);
      document.head.appendChild(script);
    }
  }
}

/* ================================================================
   SITEMAP GENERATOR
   Called by the Data & publish flow to produce a correct sitemap
   with the real site URL instead of the SITE_URL placeholder.
   ================================================================ */
function generateSitemapXml(d) {
  const base = (d.meta.siteUrl || "").replace(/\/+$/, "");
  if (!base) return null;
  const now = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: base + "/",             changefreq: "weekly",  priority: "1.0" },
    { loc: base + "/cv.html",      changefreq: "weekly",  priority: "0.9" },
    ...(d.projects || []).map(p => ({
      loc: base + "/project.html?slug=" + slugify(p.slug || p.title || "project"),
      changefreq: "monthly", priority: "0.7"
    }))
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${now}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join("\n") +
    `\n</urlset>\n`;
}

/* ================================================================
   ROBOTS.TXT GENERATOR
   ================================================================ */
function generateRobotsTxt(d) {
  const base = (d.meta.siteUrl || "").replace(/\/+$/, "");
  return `User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /documents/\n${base ? "\nSitemap: " + base + "/sitemap.xml\n" : ""}`;
}

/* ================================================================
   CROSS-TAB SYNC
   Any page that defines window.renderPage gets re-run when
   another tab saves admin changes. Debounced at 300ms so rapid
   saves (e.g. typing in a textarea) don't thrash the DOM.
   ================================================================ */
function syncAcrossTabs() {
  let debounceTimer = null;
  window.addEventListener("storage", e => {
    if (e.key !== "portfolio-content") return;
    if (typeof window.renderPage !== "function") return;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      /* Item 14: show a specific toast about what page updated */
      const toastEl = document.getElementById("toast");
      if (toastEl) {
        toastEl.textContent = "✓ Content updated from admin — page refreshed.";
        toastEl.classList.add("show");
        setTimeout(() => toastEl.classList.remove("show"), 3000);
      }
      window.renderPage();
    }, 300);
  });
}

/* ================================================================
   SLUGS + RESPONSIVE IMAGES + SERVICE WORKER (shared helpers)
   ================================================================ */
function slugify(s) {
  return String(s ?? "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "project";
}
window.slugify = slugify;

/* Resolve a project from ?slug= (preferred, stable) or legacy ?id= */
function findProject(data, params) {
  const projects = (data && data.projects) || [];
  const slug = params.get("slug");
  if (slug) {
    const i = projects.findIndex(p => slugify(p.slug || p.title) === slugify(slug));
    if (i >= 0) return { p: projects[i], i };
  }
  const id = Number.parseInt(params.get("id") || "0", 10);
  const i = Number.isInteger(id) && id >= 0 && id < projects.length ? id : 0;
  return { p: projects[i], i };
}
window.findProject = findProject;

/* Responsive variants generated under images/opt/r/ (480w + 800w) */
const RESPONSIVE_STEMS = new Set(["TAO_2128-1024x683","Meeting","Economics-Boards-Inauguration-2","shipperstowers1","predict","statistics"]);
function responsiveSrcset(src) {
  const m = String(src || "").match(/^images\/opt\/([^/]+)\.webp$/);
  if (!m) return "";
  if (m[1] === "obiri") return "images/opt/r/obiri-480.webp 480w, " + src + " 1280w";
  if (!RESPONSIVE_STEMS.has(m[1])) return "";
  return `images/opt/r/${m[1]}-480.webp 480w, images/opt/r/${m[1]}-800.webp 800w, ${src} 1280w`;
}
function srcsetAttr(src, sizes) {
  const v = responsiveSrcset(src);
  return v ? ` srcset="${v}" sizes="${sizes || "100vw"}"` : "";
}
function applyResponsive(img, src, sizes) {
  const v = responsiveSrcset(src);
  if (v) { img.srcset = v; img.sizes = sizes || "100vw"; }
}
window.srcsetAttr = srcsetAttr;
window.applyResponsive = applyResponsive;

/* 160px avatars for small circular displays (full-size would be 10-50x heavier) */
const AVATAR_THUMBS = new Set(["obiri","family1","family2","family3","profile2","pro"]);
function avatarThumb(src) {
  const m = String(src || "").match(/^images\/opt\/([^/]+)\.webp$/);
  return m && AVATAR_THUMBS.has(m[1]) ? `images/opt/thumb/${m[1]}.webp` : src;
}
window.avatarThumb = avatarThumb;

/* SW registration with user-confirmed updates (no silent swap under the reader) */
function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (!(location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) return;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js").then(reg => {
    const showUpdate = () => {
      if (!navigator.serviceWorker.controller || !reg.waiting) return;
      const toast = document.getElementById("toast");
      if (toast) {
        toast.textContent = "New version available \u2014 tap to reload.";
        toast.classList.add("show", "reloading");
        toast.onclick = () => { reg.waiting.postMessage({ type: "SKIP_WAITING" }); };
        setTimeout(() => { toast.classList.remove("show"); toast.onclick = null; }, 12000);
      }
    };
    if (reg.waiting) showUpdate();
    reg.addEventListener("updatefound", () => {
      const w = reg.installing;
      if (w) w.addEventListener("statechange", () => { if (w.state === "installed") showUpdate(); });
    });
  }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloaded || !hadController) return;
    reloaded = true;
    location.reload();
  });
}
window.registerServiceWorker = registerServiceWorker;
