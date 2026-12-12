/* ---- module-scope slider state (must be before renderPage) ---- */
    /* Image fallbacks via capture-phase delegation (CSP: no inline handlers) */
const IMG_FALLBACKS = {
  avatar: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='52'%3E%3Crect width='52' height='52' rx='8' fill='%23e2e8f0'/%3E%3Ccircle cx='26' cy='20' r='8' fill='%2394a3b8'/%3E%3Cellipse cx='26' cy='40' rx='14' ry='9' fill='%2394a3b8'/%3E%3C/svg%3E`,
  project: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='560' height='170'%3E%3Crect width='560' height='170' fill='%23e2e8f0'/%3E%3Ctext x='280' y='92' font-size='36' text-anchor='middle' fill='%2394a3b8'%3E%F0%9F%96%BC%EF%B8%8F%3C/text%3E%3C/svg%3E`,
  ref: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56'%3E%3Crect width='56' height='56' rx='8' fill='%23e2e8f0'/%3E%3Ccircle cx='28' cy='21' r='9' fill='%2394a3b8'/%3E%3Cellipse cx='28' cy='42' rx='15' ry='10' fill='%2394a3b8'/%3E%3C/svg%3E`
};
document.addEventListener("error", e => {
  const t = e.target;
  if (t && t.tagName === "IMG" && t.dataset.fallback && IMG_FALLBACKS[t.dataset.fallback] && !t.dataset.fbDone) {
    t.dataset.fbDone = "1"; t.src = IMG_FALLBACKS[t.dataset.fallback];
  }
}, true);

let slideIdx = 0;
let sliderInView = true;
    let slideFigs = [], slideBtns = [], slideTimers = [];

    function showSlide(i, manual) {
      slideIdx = i;
      slideFigs.forEach((f, j) => f.classList.toggle("active", j === i));
      slideBtns.forEach((b, j) => b.classList.toggle("on", j === i));
      if (manual) restartSlider();
    }
    function restartSlider() {
      slideTimers.forEach(clearInterval);
      slideTimers = [];
      if (!sliderInView || document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches || slideFigs.length < 2) return;
      slideTimers = [setInterval(() => showSlide((slideIdx + 1) % (slideFigs.length || 1)), 5000)];
    }

    function renderPage() {
      const data = loadSiteData();
      window.SITE = data;
      injectMeta(data);

      /* ---- header ---- */
      document.getElementById("brandLogo").src = data.profile.logo;
      document.getElementById("brandName").textContent = data.profile.name;
      document.getElementById("brandId").textContent = data.profile.jobTitle || "";

      /* ---- hero ---- */
      document.getElementById("heroName").textContent = data.profile.name;
      document.getElementById("heroRole").textContent = data.profile.jobTitle || "";
      document.getElementById("heroAvail").textContent = data.profile.availability || "";
      document.getElementById("heroSummary").textContent = data.profile.intro;
      const proofRow = document.getElementById("proofRow");
      if (proofRow) proofRow.innerHTML = `<span class="proof-stat"><strong>${(data.projects || []).length}</strong>projects shipped</span><span class="proof-stat"><strong>${(data.skills || []).length}</strong>technical skills</span><span class="proof-stat"><strong>${esc((data.profile.location || "").split(",")[0])}</strong>${esc((data.profile.location || "").includes(",") ? data.profile.location.split(",").slice(1).join(",").trim() : "")}</span>`;
      document.getElementById("strengthsList").innerHTML = (data.strengths || [])
        .map(s => `<li>${esc(s)}</li>`).join("");
      const li = document.getElementById("heroLinkedin");
      const linkedinUrl = data.profile.linkedinUrl || "";
      const hasLinkedinProfile = linkedinUrl && linkedinUrl !== "https://www.linkedin.com/" && !linkedinUrl.endsWith("/in/") && safeHref(linkedinUrl) !== "#";
      if (li) { li.href = hasLinkedinProfile ? safeHref(linkedinUrl) : "#"; li.style.display = hasLinkedinProfile ? "" : "none"; }
      document.querySelectorAll("#heroPhoto, #aboutPhoto, #aboutPhoto2").forEach(el => el.src = data.profile.photo);
      const emailCta = document.getElementById("emailCta");
      if (emailCta) emailCta.href = "mailto:" + (data.profile.email || "");

      /* ---- hero slider (images with lazy loading) ---- */
      const slider = document.getElementById("heroSlider");
      slider.querySelectorAll("img").forEach(i => i.remove());
      const dotsWrap = document.getElementById("heroDots");
      dotsWrap.innerHTML = "";
      /* Use module-scope slide vars so keyboard handler works */
      slideTimers.forEach(clearInterval); slideTimers = [];
      (data.profile.heroSlides || []).forEach((src, i) => {
        const im = document.createElement("img");
        im.src = src; im.alt = "Portfolio photo " + (i + 1); im.width = 1200; im.height = 675; applyResponsive(im, src, "(max-width: 940px) 100vw, 60vw");
        if (i > 0) im.loading = "lazy";
        if (i === 0) im.classList.add("active");
        slider.insertBefore(im, dotsWrap);
        const b = document.createElement("button");
        b.type = "button"; b.setAttribute("aria-label", "Show slide " + (i + 1));
        if (i === 0) b.classList.add("on");
        b.addEventListener("click", () => showSlide(i, true));
        dotsWrap.appendChild(b);
      });
      slideFigs = [...slider.querySelectorAll("img")];
      slideBtns = [...dotsWrap.querySelectorAll("button")];
      slideIdx = 0;
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(es => es.forEach(en => {
          sliderInView = en.isIntersecting;
          if (sliderInView) restartSlider(); else slideTimers.forEach(clearInterval);
        })).observe(slider);
      }
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) slideTimers.forEach(clearInterval);
        else if (sliderInView) restartSlider();
      });
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && slideFigs.length > 1) restartSlider();
      slider.onmouseenter = () => slideTimers.forEach(clearInterval);
      slider.onmouseleave = () => {
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && slideFigs.length > 1) restartSlider();
      };

      /* ---- testimonials / courses / calendar ---- */
      document.getElementById("testimonials").innerHTML = (data.testimonials || []).map(t => `
        <div class="test">
          <img src="${esc(avatarThumb(t.photo))}" alt="Photo of ${esc(t.name)}" loading="lazy" width="52" height="52" data-fallback="avatar">
          <blockquote class="test-body"><p>${esc(t.text)}</p><strong>${esc(t.name)}</strong></blockquote>
        </div>`).join("");
      document.getElementById("coursesList").innerHTML = (data.courses || []).map(c => `<li>${esc(c)}</li>`).join("");
      const upcoming = (data.calendar || []).filter(e => {
        const label = String(e.date || "");
        const years = label.match(/20\d{2}/g);
        if (!years) return true;
        const year = Number(years[0]);
        const datePart = label.match(/([A-Za-z]+)\s+(\d{1,2})/);
        const eventDate = datePart ? new Date(`${datePart[1]} ${datePart[2]}, ${year}`) : new Date(year, 0, 1);
        const today = new Date(); today.setHours(0, 0, 0, 0);
        return !Number.isNaN(eventDate.getTime()) && eventDate >= today;
      });
      document.getElementById("calendarBody").innerHTML = upcoming.length
        ? upcoming.map(e => `<tr><td>${esc(e.date)}</td><td>${esc(e.activity)}</td></tr>`).join("")
        : `<tr><td colspan="2">No upcoming events listed.</td></tr>`;
      document.querySelector(".calendar").hidden = !upcoming.length;
      const ig = document.querySelector(".info-grid"); if (ig) ig.style.gridTemplateColumns = upcoming.length ? "" : "1fr";

      /* ---- about ---- */
      document.getElementById("eduList").innerHTML = (data.about.education || []).map(e =>
        `<li><strong>${esc(e.level)}:</strong> ${esc(e.school)} — ${esc(e.year)}</li>`).join("");
      document.getElementById("semList").innerHTML = (data.about.seminars || []).map(s =>
        `<li>${esc(s.title)} — ${esc(s.place)} — ${esc(s.duration)} (${esc(s.year)})</li>`).join("");
      document.getElementById("communityText").textContent = data.about.community;
      document.getElementById("hobbiesText").innerHTML =
        `Hobbies: ${esc(data.about.hobbies)} Aspiration: ${esc(data.about.aspiration)}`;
      

      /* ---- experience ---- */
      const tlExp = (data.about.experience || []).map(e => `
        <div class="tl-item">
          <div class="when">${esc(e.period)}<span class="tag">INTERNSHIP</span></div>
          <div><h3>${esc(e.role)}</h3><p>${esc(e.detail)}</p></div>
        </div>`).join("");
      const tlLead = (data.about.leadership || []).map(l => `
        <div class="tl-item">
          <div class="when">${esc(l.period)}<span class="tag">LEADERSHIP</span></div>
          <div><h3>${esc(l.role)}</h3></div>
        </div>`).join("");
      const tlComm = data.about.community ? `
        <div class="tl-item">
          <div class="when">2022 — Present<span class="tag">COMMUNITY</span></div>
          <div><h3>Volunteer &amp; Community Service</h3><p>${esc(data.about.community)}</p></div>
        </div>` : "";
      document.getElementById("expTimeline").innerHTML = tlExp + tlLead + tlComm;

      /* ---- skills (item 2: animated bars, item 11: tooltips) ---- */
      const SKILL_GROUPS = [
        ["Development", /html|css|javascript|typescript|react|web|front/i],
        ["Data & analytics", /sql|\br\b|r &|rstudio|excel|statistic|data|python|power bi/i],
        ["IT support & hardware", /hardware|linux|network|computer|support|troubleshoot/i]
      ];
      const skillCard = s => {
        const pct = Math.max(0, Math.min(100, Number(s.level) || 0));
        const tip = s.context ? `<div class="skill-tip">${esc(s.context)}</div>` : "";
        const hint = s.context ? ` <span class="skill-hint" aria-hidden="true">i</span>` : "";
        return `
        <div class="skill" tabindex="0" role="meter" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(s.name)} — ${pct}%" style="--bar-w:${pct}%">
          ${tip}
          <div class="row"><span>${esc(s.name)}${hint}</span><span>${pct}%</span></div>
          <div class="bar"><i style="width:0%"></i></div>
        </div>`;
      };
      const usedSkills = new Set();
      let skillsHTML = "";
      for (const [gName, gRe] of SKILL_GROUPS) {
        const inGroup = (data.skills || []).filter(s => gRe.test(s.name) && !usedSkills.has(s));
        inGroup.forEach(s => usedSkills.add(s));
        if (inGroup.length) skillsHTML += `<div class="skill-group"><h3 class="skill-group-title">${gName}</h3><div class="skills-grid">${inGroup.map(skillCard).join("")}</div></div>`;
      }
      const restSkills = (data.skills || []).filter(s => !usedSkills.has(s));
      if (restSkills.length) skillsHTML += `<div class="skill-group"><h3 class="skill-group-title">More skills</h3><div class="skills-grid">${restSkills.map(skillCard).join("")}</div></div>`;
      document.getElementById("skillsGrid").innerHTML = skillsHTML;
        if ("IntersectionObserver" in window) animateSkills();

      /* ---- projects ---- */
      document.getElementById("projectsGrid").innerHTML = (data.projects || []).map((p, i) => {
        return `
        <article class="project${i === 0 ? " featured" : ""}">
          ${i === 0 ? '<span class="featured-badge">Featured</span>' : ""}
          <img src="${esc(p.image)}"${srcsetAttr(p.image, "(max-width: 640px) 100vw, 400px")} alt="Screenshot of ${esc(p.title)}" loading="lazy" width="560" height="170" data-fallback="project">
          <div class="body">
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.description)}</p>
            <div class="project-actions">
              <a class="btn ghost small" href="project.html?slug=${esc(slugify(p.slug || p.title))}">Project details</a>
              ${p.link && safeHref(p.link) !== "#" ? `<a class="btn ghost small" href="${esc(safeHref(p.link))}" target="_blank" rel="noopener noreferrer">Code</a>` : ""}
              ${p.demo && safeHref(p.demo) !== "#" ? `<a class="btn ghost small" href="${esc(safeHref(p.demo))}" target="_blank" rel="noopener noreferrer">Live demo</a>` : ""}
            </div>
          </div>
        </article>`;
      }).join("");

      /* ---- references ---- */
      document.getElementById("refsGrid").innerHTML = data.references.map(r => `
        <div class="ref">
          <img src="${esc(avatarThumb(r.photo))}" alt="Photo of ${esc(r.name)}" loading="lazy" width="56" height="56" data-fallback="ref">
          <div><strong>${esc(r.name)}</strong>
            <small>${esc(r.role)}${r.phone ? `<br>Phone: ${esc(r.phone)}` : ""}${r.email ? `<br>Email: ${esc(r.email)}` : ""}</small>
          </div>
        </div>`).join("");

      /* ---- gallery (items 1 & 4: lightbox + caption hover) ---- */
      const galleryGrid = document.getElementById("galleryGrid");
      galleryGrid.innerHTML = "";
      (window.__galTimers || []).forEach(clearInterval);
      window.__galTimers = [];
      /* Build flat list of all gallery images for lightbox navigation */
      window.__lbImages = [];
      (data.gallery || []).forEach((group, gi) => {
        const item = document.createElement("figure");
        item.className = "gallery-item";
        item.setAttribute("tabindex", "0");
        item.setAttribute("role", "button");
        item.setAttribute("aria-label", "View " + (group.caption || "photo"));
        group.images.forEach((src, ii) => {
          const img = document.createElement("img");
          img.src = src;
          img.alt = group.caption || "Gallery photo";
          img.loading = "lazy";
          img.width = 460;
          img.height = 190; applyResponsive(img, src, "(max-width: 600px) 50vw, 280px");
          if (ii === 0) img.classList.add("on");
          item.appendChild(img);
          window.__lbImages.push({ src, caption: group.caption || "" });
        });
        const cap = document.createElement("figcaption");
        cap.textContent = group.caption;
        item.appendChild(cap);
        const slides = item.querySelectorAll("img");
        let idx = 0;
        let galTimer = null;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const startGal = () => {
          if (galTimer || slides.length < 2 || reducedMotion) return;
          galTimer = setInterval(() => {
            if (document.hidden) return;
            slides[idx].classList.remove("on");
            idx = (idx + 1) % slides.length;
            slides[idx].classList.add("on");
          }, 3500);
        };
        const stopGal = () => { if (galTimer) { clearInterval(galTimer); galTimer = null; } };
        if (slides.length > 1 && "IntersectionObserver" in window) {
          new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) startGal(); else stopGal(); })).observe(item);
        } else startGal();
        /* Open lightbox to first image of this group */
        const lbIdx = window.__lbImages.length - group.images.length;
        const openLb = () => openLightbox(lbIdx);
        item.addEventListener("click", openLb);
        item.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(); } });
        galleryGrid.appendChild(item);
      });

      /* ---- documents ---- */
      /* ---- documents (item 10: inline PDF preview) ---- */
      document.getElementById("docsList").innerHTML = (data.documents || []).filter(d => d.public === true).map((d, i) => `
        <div class="doc" style="flex-wrap:wrap">
          <div class="n">${i + 1}</div>
          <div class="title">${esc(d.title)}</div>
          <div style="display:flex;gap:6px;flex:none">
            <button class="btn ghost small" data-doc-toggle="${i}" aria-expanded="false" id="docBtn${i}">Preview</button>
            <a href="${esc(safeHref(d.file))}" target="_blank" rel="noopener noreferrer" class="btn ghost small">Open ↗</a>
          </div>
          <div class="doc-preview-wrap" id="docPreview${i}">
            <iframe src="${esc(safeHref(d.file))}" title="${esc(d.title)}" loading="lazy"></iframe>
          </div>
        </div>`).join("");

      const hasDocs = (data.documents || []).some(d => d.public === true);
      const docsSection = document.getElementById("documents");
      const docsNav = document.querySelector('#mainNav a[href="#documents"]');
      if (docsSection) docsSection.hidden = !hasDocs;
      if (docsNav) docsNav.hidden = !hasDocs;

      /* ---- contact ---- */
      const cdEmail = document.getElementById("cdEmail");
      cdEmail.textContent = data.profile.email; cdEmail.href = "mailto:" + data.profile.email;
      const cdPhone = document.getElementById("cdPhone");
      cdPhone.textContent = data.profile.phone; cdPhone.href = "tel:" + (data.profile.phone || "").replace(/[\s-]/g, "");
      document.getElementById("cdLocation").textContent = data.profile.location;
      const waNum = (data.profile.phone || "").replace(/\D/g, "").replace(/^0/, "233");
      const cdWa = document.getElementById("cdWhatsApp");
      if (cdWa) { cdWa.href = "https://wa.me/" + waNum; cdWa.style.display = waNum ? "" : "none"; }
      const copyBtn = document.getElementById("copyEmail");
      copyBtn.onclick = async () => {
        try { await navigator.clipboard.writeText(data.profile.email); copyBtn.textContent = "Copied ✓"; setTimeout(() => copyBtn.textContent = "Copy", 1500); } catch (e) {}
      };
      const form = document.getElementById("contactForm");
      const waBtn = document.getElementById("waSend");
      if (waBtn) waBtn.onclick = () => {
        const body = `Name: ${form.name.value}\nEmail: ${form.email.value}${form.phone.value ? `\nPhone: ${form.phone.value}` : ""}\n\n${form.message.value}`;
        window.open("https://wa.me/" + waNum + "?text=" + encodeURIComponent(body), "_blank", "noopener");
      };
      form.onsubmit = async e => {
        e.preventDefault();
        const note = document.getElementById("formNote");
        const f = e.target;
        if (!f.reportValidity()) return;
        /* Item 10: honeypot check — if _gotcha is filled, silently ignore */
        if (f._gotcha && f._gotcha.value) { note.className = "form-note ok"; note.textContent = "Thank you — your message has been sent."; f.reset(); return; }
        const endpoint = (data.contact || {}).formEndpoint;
        if (!endpoint) {
          const body = `Name: ${f.name.value}\nEmail: ${f.email.value}${f.phone.value ? `\nPhone: ${f.phone.value}` : ""}\n\n${f.message.value}`;
          window.location.href = `mailto:${data.profile.email}?subject=${encodeURIComponent(f.subject.value)}&body=${encodeURIComponent(body)}`;
          return;
        }
        note.className = "form-note";
        note.textContent = "Sending…";
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Accept": "application/json", "Content-Type": "application/json" },
            body: JSON.stringify({ name: f.name.value, subject: f.subject.value, email: f.email.value, phone: f.phone.value, message: f.message.value })
          });
          if (res.ok) {
            note.className = "form-note ok";
            note.textContent = "Thank you — your message has been sent. I'll reply shortly.";
            f.reset();
          } else {
            note.className = "form-note err";
            note.textContent = "Could not send the message. Please email me directly instead.";
          }
        } catch (err) {
          note.className = "form-note err";
          note.textContent = "Could not send. Please email me directly instead.";
        }
      };

      /* ---- footer ---- */
      document.getElementById("footName").textContent = data.profile.name;
      document.getElementById("footName2").textContent = data.profile.name;
      document.getElementById("footId").textContent = data.profile.jobTitle ? " — " + data.profile.jobTitle : "";
      document.getElementById("footSub").textContent = "BTech Information Technology — Takoradi Technical University";
      document.getElementById("year").textContent = new Date().getFullYear();
      document.getElementById("socialsRow").innerHTML = socialsHTML(data);

      /* ---- analytics (GoatCounter) ---- */
      document.querySelectorAll('script[data-gc]').forEach(s => s.remove());
      if (data.meta.analytics) {
        const s = document.createElement("script");
        s.src = "https://" + data.meta.analytics.replace(/^https?:\/\//, "").replace(/\/count$/, "") + "/count";
        s.async = true; s.setAttribute("data-gc", "1");
        document.body.appendChild(s);
      }

      /* ---- reveal-on-scroll (re)bind ---- */
      const revealEls = document.querySelectorAll(".reveal:not(.in)");
      if ("IntersectionObserver" in window) {
        if (window.__revealIO) window.__revealIO.disconnect();
        window.__revealIO = new IntersectionObserver(entries => {
          entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); window.__revealIO.unobserve(en.target); } });
        }, { threshold: 0.08 });
        revealEls.forEach(el => window.__revealIO.observe(el));
      } else revealEls.forEach(el => el.classList.add("in"));
    }

    /* ---- mobile menu ---- */
    const menuBtn = document.getElementById("menuToggle");
    const nav = document.getElementById("mainNav");
    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });
    nav.addEventListener("click", e => {
      if (e.target.tagName === "A") { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
    });

    /* ---- active nav on scroll ---- */
    const navLinks = [...document.querySelectorAll("#mainNav a")];
    const sections = navLinks.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    window.addEventListener("scroll", () => {
      let cur = sections[0];
      for (const s of sections) if (s && s.getBoundingClientRect().top <= 120) cur = s;
      navLinks.forEach(a => {
        if (a.getAttribute("href") === "#" + cur.id) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
      document.getElementById("toTop").classList.toggle("show", window.scrollY > 600);
    }, { passive: true });
    document.getElementById("toTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    /* ---- PWA install prompt ---- */
    let deferredPrompt = null;
    const banner = document.getElementById("installBanner");
    const installBtn = document.getElementById("installBtn");
    const dismissBtn = document.getElementById("dismissBtn");

    window.addEventListener("beforeinstallprompt", e => {
      e.preventDefault();
      deferredPrompt = e;
      // Don't show if user dismissed before
      if (!localStorage.getItem("pwa-dismissed-at") || Date.now() - Number(localStorage.getItem("pwa-dismissed-at")) > 30 * 24 * 3600 * 1000) {
        // Small delay so it doesn't pop on first glance
        setTimeout(() => { banner.classList.add("show"); document.body.classList.add("banner-up"); }, 3000);
      }
    });

    installBtn.addEventListener("click", async () => {
      banner.classList.remove("show"); document.body.classList.remove("banner-up");
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (outcome === "accepted") {
        // Show a brief success toast
        const t = document.getElementById("toast");
        if (t) { t.textContent = "App installed — find it on your home screen."; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 3000); }
      }
    });

    dismissBtn.addEventListener("click", () => {
      banner.classList.remove("show"); document.body.classList.remove("banner-up");
      localStorage.setItem("pwa-dismissed-at", String(Date.now()));
    });

    // Hide banner if already installed (standalone mode)
    if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) {
      banner.style.display = "none";
    }

    window.addEventListener("appinstalled", () => {
      banner.classList.remove("show"); document.body.classList.remove("banner-up");
      deferredPrompt = null;
    });

    /* ---- Item 9: keyboard slider control ---- */
    document.addEventListener("keydown", e => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
      if (slideFigs.length > 1 && e.key === "ArrowLeft") showSlide((slideIdx - 1 + slideFigs.length) % slideFigs.length, true);
      if (slideFigs.length > 1 && e.key === "ArrowRight") showSlide((slideIdx + 1) % slideFigs.length, true);
    });

    /* ══════════════════════════════════════════════
       Item 1: Gallery lightbox
    ══════════════════════════════════════════════ */
    let lbIdx = 0;
let lbReturnFocus = null;
    function openLightbox(i) {
      const imgs = window.__lbImages || [];
      if (!imgs.length) return;
      lbIdx = ((i % imgs.length) + imgs.length) % imgs.length;
      const { src, caption } = imgs[lbIdx];
      document.getElementById("lbImg").src = src;
      document.getElementById("lbImg").alt = caption;
      document.getElementById("lbCaption").textContent = caption;
      document.getElementById("lbCounter").textContent = (lbIdx + 1) + " / " + imgs.length;
      lbReturnFocus = document.activeElement;
      document.getElementById("lightbox").classList.add("open");
      document.getElementById("lbClose").focus();
      document.body.style.overflow = "hidden";
    }
    function closeLightbox() {
      document.getElementById("lightbox").classList.remove("open");
      document.body.style.overflow = "";
      if (lbReturnFocus && document.contains(lbReturnFocus)) lbReturnFocus.focus();
    }
    document.getElementById("lbClose").addEventListener("click", closeLightbox);
    /* Swipe navigation on touch devices */
    let lbTouchX = null;
    const lbEl = document.getElementById("lightbox");
    lbEl.addEventListener("touchstart", e => { lbTouchX = e.touches[0].clientX; }, { passive: true });
    lbEl.addEventListener("touchend", e => {
      if (lbTouchX === null) return;
      const dx = e.changedTouches[0].clientX - lbTouchX;
      if (Math.abs(dx) > 50) openLightbox(dx < 0 ? lbIdx + 1 : lbIdx - 1);
      lbTouchX = null;
    }, { passive: true });
    document.getElementById("lbPrev").addEventListener("click", () => openLightbox(lbIdx - 1));
    document.getElementById("lbNext").addEventListener("click", () => openLightbox(lbIdx + 1));
    document.getElementById("lightbox").addEventListener("click", e => { if (e.target === e.currentTarget) closeLightbox(); });
    document.addEventListener("keydown", e => {
      if (!document.getElementById("lightbox").classList.contains("open")) return;
      if (e.key === "Tab") {
        const btns = [document.getElementById("lbClose"), document.getElementById("lbPrev"), document.getElementById("lbNext")].filter(Boolean);
        const first = btns[0], last = btns[btns.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(lbIdx - 1);
      if (e.key === "ArrowRight") openLightbox(lbIdx + 1);
    });

    /* ══════════════════════════════════════════════
       Item 2: Skill bar animation on scroll
    ══════════════════════════════════════════════ */
    /* Scrollspy: highlight the nav link for the section in view */
    const spyLinks = [...document.querySelectorAll('#mainNav a[href^="#"]')];
    const spyMap = {};
    spyLinks.forEach(a => { const id = a.getAttribute("href").slice(1); if (id && id !== "home") { const el = document.getElementById(id); if (el) spyMap[id] = a; } });
    const setCurrent = a => spyLinks.forEach(x => { if (x === a) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); });
    if ("IntersectionObserver" in window && Object.keys(spyMap).length) {
      const spy = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting && spyMap[en.target.id]) setCurrent(spyMap[en.target.id]); }), { rootMargin: "-38% 0px -52% 0px" });
      Object.values(spyMap).forEach(el => spy.observe(el));
    }
    window.addEventListener("scroll", () => {
      if (window.scrollY < 160) { const home = spyLinks.find(a => a.getAttribute("href") === "#home"); if (home) setCurrent(home); }
    }, { passive: true });

    renderPage();

    function animateSkills() {
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add("animated");
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.3 });
      document.querySelectorAll(".skill").forEach(el => io.observe(el));
    }
    if ("IntersectionObserver" in window) animateSkills();
    else document.querySelectorAll(".skill").forEach(el => el.classList.add("animated"));

    /* ══════════════════════════════════════════════
       Item 3: Scroll progress bar
    ══════════════════════════════════════════════ */
    const scrollBar = document.getElementById("scrollBar");
    function updateScrollBar() {
      const el = document.documentElement;
      const pct = el.scrollTop / (el.scrollHeight - el.clientHeight) * 100;
      scrollBar.style.width = Math.min(100, pct) + "%";
    }
    window.addEventListener("scroll", updateScrollBar, { passive: true });

    /* ══════════════════════════════════════════════
       Item 9: Contact textarea character count
    ══════════════════════════════════════════════ */
    const msgArea = document.getElementById("msgArea");
    const charCount = document.getElementById("charCount");
    if (msgArea && charCount) {
      msgArea.addEventListener("input", () => {
        const len = msgArea.value.length;
        const max = parseInt(msgArea.getAttribute("maxlength") || "1000", 10);
        charCount.textContent = len + " / " + max;
        charCount.className = "char-count" + (len > max * 0.9 ? " warn" : "") + (len >= max ? " over" : "");
      });
    }

    /* ══════════════════════════════════════════════
       Item 10: PDF inline preview toggle
    ══════════════════════════════════════════════ */
    function toggleDocPreview(i) {
      const wrap = document.getElementById("docPreview" + i);
      const btn  = document.getElementById("docBtn" + i);
      if (!wrap) return;
      const isOpen = wrap.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
      btn.textContent = isOpen ? "Hide" : "Preview";
    }
    window.toggleDocPreview = toggleDocPreview;
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-doc-toggle]");
      if (b) toggleDocPreview(Number(b.dataset.docToggle));
    });

    /* ══════════════════════════════════════════════
       Item 17: Debounce storage events (300ms)
    ══════════════════════════════════════════════ */
    syncAcrossTabs();

    /* ---- service worker (offline + PWA) ---- */
    registerServiceWorker();
