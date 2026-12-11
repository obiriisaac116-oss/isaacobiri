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
  if (isProfileLink(s.github)) items.push(`<a href="${esc(safeHref(s.github))}" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile"><img src="${esc(s.githubIcon)}" alt="" width="20" height="20" loading="lazy">GitHub</a>`);
  if (isProfileLink(s.linkedin)) items.push(`<a href="${esc(safeHref(s.linkedin))}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile"><img src="${esc(s.linkedinIcon)}" alt="" width="20" height="20" loading="lazy">LinkedIn</a>`);
  if (isProfileLink(s.x)) items.push(`<a href="${esc(safeHref(s.x))}" target="_blank" rel="noopener noreferrer" aria-label="X profile"><img src="${esc(s.xIcon)}" alt="" width="20" height="20" loading="lazy">X</a>`);
  if (d.profile.email) items.push(`<a href="mailto:${esc(d.profile.email)}" aria-label="Email ${esc(d.profile.name)}"><img src="${esc(s.gmailIcon)}" alt="" width="20" height="20" loading="lazy">Email</a>`);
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
  document.querySelectorAll("[data-injected]").forEach(el => el.remove());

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
    const tag = document.createElement("meta");
    tag.setAttribute(attr, key);
    tag.setAttribute("content", val);
    tag.setAttribute("data-injected", "1");
    document.head.appendChild(tag);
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
    const existing = document.querySelector('link[rel="canonical"][data-injected]');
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
    const existingLd = document.querySelector('script[type="application/ld+json"][data-injected]');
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
    ...(d.projects || []).map((_, i) => ({
      loc: base + "/project.html?id=" + i,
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
