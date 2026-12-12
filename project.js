const PROJ_FALLBACK = `data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22360%22 height=%22100%22%3E%3Crect width=%22360%22 height=%22100%22 fill=%22%23e2e8f0%22/%3E%3Ctext x=%22180%22 y=%2256%22 font-size=%2228%22 text-anchor=%22middle%22 fill=%22%2394a3b8%22%3E%F0%9F%96%BC%EF%B8%8F%3C/text%3E%3C/svg%3E`;
document.addEventListener("error", e => { const t = e.target; if (t && t.tagName === "IMG" && t.dataset.fallback === "project" && !t.dataset.fbDone) { t.dataset.fbDone = "1"; t.src = PROJ_FALLBACK; } }, true);
function renderPage() {
      const data = loadSiteData();
      window.SITE = data;
      const projects = data.projects || [];
      if (!projects.length) {
        document.querySelector(".card > .pill").textContent = "PROJECT DETAILS";
        document.getElementById("pTitle").textContent = "No projects to show yet";
        document.getElementById("pDesc").textContent = "Return to the portfolio to explore other sections.";
        document.getElementById("pImage").hidden = true;
        document.getElementById("pActions").replaceChildren();
        document.querySelectorAll(".cs-section").forEach(section => section.hidden = true);
        document.querySelector(".all-projects").hidden = true;
        document.querySelector(".proj-nav").hidden = true;
        const toc0 = document.getElementById("caseToc"); if (toc0) toc0.hidden = true;
        injectMeta(data, {
          pageTitle: "Projects — " + data.profile.name,
          pageUrl: data.meta.siteUrl ? data.meta.siteUrl.replace(/\/+$/, "") + "/project.html" : ""
        });
        return;
      }
      document.querySelectorAll(".cs-section").forEach(section => section.hidden = false);
      document.querySelector(".all-projects").hidden = false;
      document.querySelector(".proj-nav").hidden = false;
      const { i: id } = findProject(data, new URLSearchParams(location.search)); /* ?slug= preferred, legacy ?id= still works */
      const p = projects[id];
      const cs = p.caseStudy || {};
      document.querySelector(".card > .pill").textContent = hasCaseStudy(p) ? "CASE STUDY" : "PROJECT DETAILS";

      /* Item 6 — OG/meta tags on project page */
      injectMeta(data, {
        pageTitle: p.title + " — Isaac Obiri",
        pageDesc: p.description || "",
        pageImage: p.image && !p.image.startsWith("data:") ? p.image : data.profile.photo,
        pageUrl: data.meta.siteUrl ? data.meta.siteUrl.replace(/\/+$/, "") + "/project.html?slug=" + slugify(p.slug || p.title) : ""
      });
      document.title = p.title + " — Isaac Obiri";

      document.getElementById("pTitle").textContent = p.title;
      document.getElementById("pDesc").textContent = p.description || "";

      const img = document.getElementById("pImage");
      if (p.image) { img.src = p.image; applyResponsive(img, p.image, "(max-width: 900px) 100vw, 800px"); img.alt = "Screenshot of " + p.title; img.hidden = false; }
      else { img.removeAttribute("src"); img.hidden = true; }

      /* action buttons */
      const acts = [];
      if (p.link && safeHref(p.link) !== "#") acts.push(`<a class="btn" href="${esc(safeHref(p.link))}" target="_blank" rel="noopener noreferrer">View the code</a>`);
      if (p.demo && safeHref(p.demo) !== "#") acts.push(`<a class="btn ghost" href="${esc(safeHref(p.demo))}" target="_blank" rel="noopener noreferrer">Live demo</a>`);
      acts.push(`<a class="btn ghost" href="cv.html">Download my CV</a>`);
      acts.push(`<a class="btn ghost" href="index.html#contact">Contact me</a>`);
      document.getElementById("pActions").innerHTML = acts.join("");

      /* case study */
      document.getElementById("pProblem").textContent = cs.problem || "";
      document.getElementById("pApproach").textContent = cs.approach || "";
      document.getElementById("pTech").innerHTML = (cs.tech || "")
        .split(",").map(t => t.trim()).filter(Boolean)
        .map(t => `<span class="chip">${esc(t)}</span>`).join("");
      document.getElementById("pLearnings").textContent = cs.learnings || "";
      [["pProblem", cs.problem], ["pApproach", cs.approach], ["pTech", cs.tech], ["pLearnings", cs.learnings]].forEach(([id, value]) => {
        if (!value) document.getElementById(id).closest(".cs-section").hidden = true;
        const tocLink = document.querySelector(`.toc a[data-sec="${id}"]`);
        if (tocLink) tocLink.hidden = !value;
      });
      const tocEl = document.getElementById("caseToc");
      if (tocEl) tocEl.hidden = !tocEl.querySelector("a:not([hidden])");

      /* prev / next */
      const prevEl = document.getElementById("prevProj");
      const nextEl = document.getElementById("nextProj");
      [prevEl, nextEl].forEach(el => { el.classList.remove("disabled"); el.removeAttribute("aria-disabled"); el.tabIndex = 0; });
      if (id === 0) prevEl.classList.add("disabled");
      else prevEl.href = "project.html?slug=" + slugify(projects[id - 1].slug || projects[id - 1].title);
      if (id === projects.length - 1) nextEl.classList.add("disabled");
      else nextEl.href = "project.html?slug=" + slugify(projects[id + 1].slug || projects[id + 1].title);
      if (id === 0) { prevEl.setAttribute("aria-disabled", "true"); prevEl.tabIndex = -1; }
      if (id === projects.length - 1) { nextEl.setAttribute("aria-disabled", "true"); nextEl.tabIndex = -1; }

      /* prev/next card labels + thumbs */
      const setPn = (el, idx) => {
        const img = el.querySelector(".pn-thumb"), ttl = el.querySelector(".pn-title");
        if (!img || !ttl) return;
        if (idx >= 0 && idx < projects.length) {
          if (projects[idx].image) { img.src = projects[idx].image; img.style.display = ""; } else img.style.display = "none";
          ttl.textContent = projects[idx].title || "";
        } else { img.style.display = "none"; ttl.textContent = ""; }
      };
      setPn(prevEl, id - 1); setPn(nextEl, id + 1);

      /* thumbnail strip */
      document.getElementById("projThumbs").innerHTML = projects.map((pr, i) => `
        <a class="thumb${i === id ? " current" : ""}" href="project.html?slug=${esc(slugify(pr.slug || pr.title))}" aria-current="${i === id ? "page" : "false"}">
          <img src="${esc(pr.image)}" alt="${esc(pr.title)}" loading="lazy" width="360" height="100" data-fallback="project">
          <div class="tl">${esc(pr.title)}</div>
        </a>`).join("");
    }

    renderPage();
    syncAcrossTabs();
    registerServiceWorker();

    /* Item 9 — keyboard arrow key navigation between projects */
    document.addEventListener("keydown", e => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const link = document.getElementById(e.key === "ArrowLeft" ? "prevProj" : "nextProj");
        if (link && !link.classList.contains("disabled")) link.click();
      }
    });
