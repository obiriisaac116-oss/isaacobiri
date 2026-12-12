function renderPage() {
      const d = loadSiteData();
      window.SITE = d;
      /* Item 6 — OG/meta tags on CV page */
      injectMeta(d, { pageTitle: "CV — " + d.profile.name, pageUrl: d.meta.siteUrl ? d.meta.siteUrl.replace(/\/+$/, "") + "/cv.html" : "" });
      document.title = "CV — " + d.profile.name;

      document.getElementById("cvPhoto").src = d.profile.photo;
      document.getElementById("cvName").textContent = d.profile.name;
      document.getElementById("cvRole").textContent = d.profile.jobTitle || "";
      document.getElementById("cvAvail").textContent = d.profile.availability || "";

      document.getElementById("cvContact").innerHTML =
        `<a href="mailto:${esc(d.profile.email)}">${esc(d.profile.email)}</a><br>` +
        `${esc(d.profile.phone)}<br>${esc(d.profile.location)}` +
        (d.socials.github && safeHref(d.socials.github) !== "#"
          ? `<br><a href="${esc(safeHref(d.socials.github))}" target="_blank" rel="noopener noreferrer">GitHub</a>` : "") +
        (d.profile.linkedinUrl && safeHref(d.profile.linkedinUrl) !== "#" && !d.profile.linkedinUrl.endsWith("/in/") && d.profile.linkedinUrl !== "https://www.linkedin.com/"
          ? ` · <a href="${esc(safeHref(d.profile.linkedinUrl))}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : "");

      document.getElementById("cvSummary").textContent = d.profile.intro;

      document.getElementById("cvStrengths").innerHTML = (d.strengths || [])
        .map(s => `<li>${esc(s)}</li>`).join("");

      document.getElementById("cvSkills").innerHTML = skillChipsHTML(d);

      document.getElementById("cvEdu").innerHTML = [...d.about.education].reverse().slice(0, 2) /* tertiary + SHS only on CV */.map(e => `
        <div class="entry">
          <div class="top"><strong>${esc(e.school)}</strong><span class="date">${esc(e.year)}</span></div>
          <div class="where">${esc(e.level)}</div>
        </div>`).join("");

      document.getElementById("cvExp").innerHTML = d.about.experience.map(e => `
        <div class="entry">
          <div class="top"><strong>${esc(e.role)}</strong><span class="date">${esc(e.period)}</span></div>
          <p>${esc(e.detail)}</p>
        </div>`).join("");

      document.getElementById("cvProjects").innerHTML = d.projects.map((p, i) => {
        const links = [];
        if (p.link && safeHref(p.link) !== "#") links.push(`<a href="${esc(safeHref(p.link))}" target="_blank" rel="noopener noreferrer">Code</a>`);
        if (p.demo && safeHref(p.demo) !== "#") links.push(`<a href="${esc(safeHref(p.demo))}" target="_blank" rel="noopener noreferrer">Demo</a>`);
        links.push(`<a href="project.html?slug=${esc(slugify(p.slug || p.title))}">Project details</a>`);
        return `
        <div class="entry">
          <div class="top"><strong>${esc(p.title)}</strong></div>
          <p>${esc(p.description)}</p>
          ${links.length ? `<div class="proj-link">${links.join(" · ")}</div>` : ""}
        </div>`;
      }).join("");

      document.getElementById("cvLead").innerHTML =
        d.about.leadership.map(l => `
          <div class="entry">
            <div class="top"><strong>${esc(l.role)}</strong><span class="date">${esc(l.period)}</span></div>
          </div>`).join("") +
        (d.about.community ? `<p style="margin-top:4px">${esc(d.about.community)}</p>` : "");

      document.getElementById("cvSeminars").innerHTML = d.about.seminars.map(s =>
        `<li>${esc(s.title)} — ${esc(s.place)} (${esc(s.year)})</li>`).join("");

      document.getElementById("cvRefs").innerHTML = d.references.map(r => `
        <div class="ref-entry">
          <strong>${esc(r.name)}</strong>
          <div class="where">${esc(r.role)}</div>
          <p>${esc(r.phone)}<br>${esc(r.email)}</p>
        </div>`).join("");
    }

    renderPage();
    syncAcrossTabs();
    registerServiceWorker();

    /* item 7: CV sticky back-to-top */
    const cvTop = document.createElement("button");
    cvTop.className = "cv-to-top";
    cvTop.setAttribute("aria-label", "Back to top");
    cvTop.textContent = "↑ Top";
    document.body.appendChild(cvTop);
    window.addEventListener("scroll", () => cvTop.classList.toggle("show", window.scrollY > 500), { passive: true });
    cvTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

const printBtn = document.getElementById("printBtn");
if (printBtn) printBtn.addEventListener("click", () => window.print());
