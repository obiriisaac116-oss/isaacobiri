/* =====================================================
   RENDER — shared rendering helpers used by every page
   (index.html, cv.html, project.html, admin.html) so the
   pages can never drift apart. Depends on site-data.js.
   ===================================================== */

/* HTML-escape any value — assigned to window so all pages can use it */
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
window.esc = esc;

/* Absolute URL for a (possibly relative) asset, based on meta.siteUrl */
function absUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  const base = (window.SITE && window.SITE.meta && window.SITE.meta.siteUrl || "").replace(/\/+$/, "");
  return base ? base + "/" + String(path).replace(/^\.?\//, "") : path;
}

/* True if a project has any case-study content */
function hasCaseStudy(p) {
  const cs = p.caseStudy || {};
  return !!(cs.problem || cs.approach || cs.tech || cs.learnings);
}

/* The one contact line used in headers/footers everywhere */
function contactLine(d) {
  return [
    d.profile.email ? `<a href="mailto:${esc(d.profile.email)}">${esc(d.profile.email)}</a>` : "",
    d.profile.phone ? esc(d.profile.phone) : "",
    d.profile.location ? esc(d.profile.location) : ""
  ].filter(Boolean).join(" · ");
}

/* Social icon links — identical markup on every page */
function socialsHTML(d) {
  const s = d.socials || {};
  const items = [];
  if (s.github) items.push(`<a href="${esc(s.github)}" target="_blank" rel="noopener" aria-label="GitHub profile"><img src="${esc(s.githubIcon)}" alt="" width="20" height="20" loading="lazy">GitHub</a>`);
  if (s.linkedin) items.push(`<a href="${esc(s.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn profile"><img src="${esc(s.linkedinIcon)}" alt="" width="20" height="20" loading="lazy">LinkedIn</a>`);
  if (s.x) items.push(`<a href="${esc(s.x)}" target="_blank" rel="noopener" aria-label="X profile"><img src="${esc(s.xIcon)}" alt="" width="20" height="20" loading="lazy">X</a>`);
  if (d.profile.email) items.push(`<a href="mailto:${esc(d.profile.email)}" aria-label="Email ${esc(d.profile.name)}"><img src="${esc(s.gmailIcon)}" alt="" width="20" height="20" loading="lazy">Email</a>`);
  return items.join("");
}

/* Skill chips (used by CV + project pages) */
function skillChipsHTML(d) {
  return (d.skills || []).map(s => `<span class="chip">${esc(s.name)}</span>`).join("");
}

/* Name + role header block, same everywhere */
function nameBlockHTML(d) {
  return `<span class="nb-name">${esc(d.profile.name)}</span><span class="nb-role">${esc(d.profile.jobTitle || "")}</span>`;
}

/* <head> SEO/OG meta tags injected dynamically from site data.
   Idempotent — clears previously injected tags before re-running. */
function injectMeta(d) {
  /* Remove any tags we previously injected so re-renders don't duplicate */
  document.querySelectorAll('[data-injected]').forEach(el => el.remove());

  const m = d.meta || {};
  const title = `${d.profile.name}${d.profile.jobTitle ? " — " + d.profile.jobTitle : ""}`;
  const desc = (d.profile.intro || "").slice(0, 160);

  const add = (attr, key, val) => {
    if (!val) return;
    const tag = document.createElement("meta");
    tag.setAttribute(attr, key);
    tag.setAttribute("content", val);
    tag.setAttribute("data-injected", "1");
    document.head.appendChild(tag);
  };

  document.title = m.siteTitle || title;
  add("name", "description", desc);
  add("property", "og:title", title);
  add("property", "og:type", "website");
  add("property", "og:description", desc);

  const ogImg = absUrl(d.profile.photo);
  if (m.siteUrl && ogImg) {
    add("property", "og:url", m.siteUrl.replace(/\/+$/, "") + "/");
    add("property", "og:image", ogImg);
    add("name", "twitter:card", "summary_large_image");
    add("name", "twitter:title", title);
    add("name", "twitter:description", desc);
    add("name", "twitter:image", ogImg);

    /* canonical — only one ever */
    const existing = document.querySelector('link[rel="canonical"][data-injected]');
    if (!existing) {
      const link = document.createElement("link");
      link.rel = "canonical";
      link.href = m.siteUrl.replace(/\/+$/, "") + "/";
      link.setAttribute("data-injected", "1");
      document.head.appendChild(link);
    } else {
      existing.href = m.siteUrl.replace(/\/+$/, "") + "/";
    }
  }

  /* JSON-LD — replace, never append a second one */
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

/* Re-render hook: any page that defines window.renderPage gets
   re-run when another tab saves admin changes (live cross-tab sync). */
function syncAcrossTabs() {
  window.addEventListener("storage", e => {
    if (e.key === "portfolio-content" && typeof window.renderPage === "function") {
      window.renderPage();
    }
  });
}
