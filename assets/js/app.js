(function () {
  const data = window.PROFILE_DATA;
  let currentLang = "zh";
  let currentFilter = "all";
  let currentQuery = "";

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function buildBibtex(pub) {
    const firstLast = (pub.authors[0] || "Wang").split(" ").slice(-1)[0].toLowerCase();
    const key = `${firstLast}${pub.year}_${pub.id}`;
    const authors = pub.authors.join(" and ");
    if (pub.type === "conference") {
      return `@inproceedings{${key},\n  author={${authors}},\n  title={${pub.title}},\n  booktitle={${pub.venue}},\n  year={${pub.year}},\n  pages={${pub.pages}},\n  doi={${pub.doi}}\n}`;
    }
    const volLine = pub.volume ? `\n  volume={${pub.volume}},` : "";
    const numLine = pub.issue ? `\n  number={${pub.issue}},` : "";
    return `@article{${key},\n  author={${authors}},\n  title={${pub.title}},\n  journal={${pub.venue}},${volLine}${numLine}\n  pages={${pub.pages}},\n  year={${pub.year}},\n  doi={${pub.doi}}\n}`;
  }

  function formatAuthors(authors) {
    return authors
      .map((a) => (a === "Bingying Wang" ? `<span class="me">${a}</span>` : a))
      .join(", ");
  }

  function renderProfile() {
    const d = data[currentLang];
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
    document.title = currentLang === "zh"
      ? "汪冰滢 (Bingying Wang) · 南京信息工程大学"
      : "Bingying Wang · Nanjing University of Information Science & Technology";

    $("#brand-name").textContent = d.name;
    $("#hero-name").innerHTML = `${d.name} <span class="hero-title-sub">${d.nameEn}</span>`;
    $("#hero-role").textContent = d.title;
    $("#hero-affiliation").textContent = d.affiliation;
    $("#hero-team").textContent = d.team;
    $("#hero-location").textContent = d.location;
    $("#hero-email").textContent = data.email;
    $("#hero-email").href = `mailto:${data.email}`;

    $("#hero-tags").innerHTML = d.researchTags
      .map((t) => `<span class="tag">${t}</span>`)
      .join("");

    $$("[data-nav]").forEach((el) => {
      const k = el.getAttribute("data-nav");
      if (d.nav[k]) el.textContent = d.nav[k];
    });

    $$("[data-label]").forEach((el) => {
      const k = el.getAttribute("data-label");
      if (d.labels[k]) el.textContent = d.labels[k];
    });

    $("#pub-subtitle").textContent = d.labels.pubSubtitle;
    $("#pub-search").placeholder = d.labels.searchPlaceholder;
    $("#footer-note").textContent = d.labels.footerNote;
    $("#footer-year").textContent = new Date().getFullYear();
    $("#lang-toggle").textContent = currentLang === "zh" ? "English" : "中文";

    // Stats bar
    // const statsItems = [
    //   { num: data.stats.totalPapers, label: d.labels.totalPubs },
    //   { num: data.stats.journalPapers, label: d.labels.journalCount },
    //   { num: `${data.stats.citations}+`, label: d.labels.totalCites },
    //   { num: data.stats.patents, label: d.labels.patentCount }
    // ];
    // $("#stats-bar").innerHTML = statsItems
    //   .map(
    //     (s) =>
    //       `<div class="stat-card"><div class="stat-num">${s.num}</div><div class="stat-label">${s.label}</div></div>`
    //   )
    //   .join("");

    // Bio
    $("#bio-content").innerHTML = d.bio.map((p) => `<p>${p}</p>`).join("");

    // Work & Education
    $("#work-list").innerHTML = d.work
      .map(
        (w) => `
      <div class="timeline-item">
        <div class="timeline-period">${w.period}</div>
        <div class="timeline-org">${w.org}</div>
        <div class="timeline-role">${w.role}</div>
        <div class="timeline-detail">${w.detail}</div>
      </div>`
      )
      .join("");

    $("#edu-list").innerHTML = d.education
      .map(
        (e) => `
      <div class="timeline-item">
        <div class="timeline-period">${e.period}</div>
        <div class="timeline-org">${e.org}</div>
        <div class="timeline-role">${e.role}</div>
        <div class="timeline-detail">${e.detail}</div>
      </div>`
      )
      .join("");

    // Projects
    $("#project-list").innerHTML = d.projects
      .map(
        (p) => `
      <div class="info-card">
        <div class="info-card-meta">${p.period} · ${p.role}</div>
        <div class="info-card-title">${p.title}</div>
        <div class="info-card-sub">${p.detail}</div>
      </div>`
      )
      .join("");

    // Patents
    $("#patent-list").innerHTML = d.patents
      .map(
        (pt) => `
      <div class="info-card">
        <div class="info-card-meta">${pt.type} · ${pt.number} · ${pt.year}</div>
        <div class="info-card-title">${pt.title}</div>
        <div class="info-card-sub">${pt.authors}</div>
      </div>`
      )
      .join("");

    // Services
    $("#service-list").innerHTML = d.services
      .map(
        (sv) => `
      <div class="service-card">
        <div>
          <div class="service-role">${sv.role}</div>
          <div class="service-period">${sv.period}</div>
        </div>
        <span class="service-cat">${sv.category}</span>
      </div>`
      )
      .join("");

    renderFilters();
    renderPublications();
  }

  function renderFilters() {
    const labels = data[currentLang].labels;
    const filters = [
      { key: "all", text: labels.filterAll },
      { key: "journal", text: labels.filterJournal },
      { key: "early", text: labels.filterEarly },
      { key: "conference", text: labels.filterConf }
    ];
    $("#pub-filters").innerHTML = filters
      .map(
        (f) =>
          `<button type="button" class="filter-btn ${currentFilter === f.key ? "active" : ""}" data-filter="${f.key}">${f.text}</button>`
      )
      .join("");

    $$("#pub-filters .filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentFilter = btn.getAttribute("data-filter");
        renderFilters();
        renderPublications();
      });
    });
  }

  function renderPublications() {
    const labels = data[currentLang].labels;
    const q = currentQuery.trim().toLowerCase();

    const filtered = data.publications.filter((p) => {
      if (currentFilter !== "all" && p.type !== currentFilter) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.venue} ${p.authors.join(" ")} ${p.year} ${p.doi}`.toLowerCase();
      return hay.includes(q);
    });

    if (filtered.length === 0) {
      $("#pub-list").innerHTML = `<p style="color:var(--text-muted);">${
        currentLang === "zh" ? "未找到匹配的论文条目。" : "No matching publications found."
      }</p>`;
      return;
    }

    const years = Array.from(new Set(filtered.map((p) => p.year))).sort((a, b) => b - a);
    const typeMap = {
      journal: { cls: "badge-journal", zh: "期刊论文", en: "Journal" },
      early: { cls: "badge-early", zh: "Early Access", en: "Early Access" },
      conference: { cls: "badge-conference", zh: "国际会议", en: "Conference" }
    };

    $("#pub-list").innerHTML = years
      .map((yr) => {
        const list = filtered.filter((p) => p.year === yr);
        const itemsHtml = list
          .map((p) => {
            const t = typeMap[p.type];
            const volStr =
              p.type === "early"
                ? "Early Access"
                : [
                    p.volume ? `vol. ${p.volume}` : "",
                    p.issue ? `no. ${p.issue}` : "",
                    p.pages ? `pp. ${p.pages}` : ""
                  ]
                    .filter(Boolean)
                    .join(", ");
            const citeBadge =
              p.citations > 0
                ? `<span class="badge badge-cite">${
                    currentLang === "zh" ? `IEEE 引用 ${p.citations}` : `Cited by ${p.citations}`
                  }</span>`
                : "";
            return `
            <article class="pub-item">
              <div class="pub-top">
                <span class="badge ${t.cls}">${t[currentLang]}</span>
                <span class="badge badge-cite">${p.venueShort}</span>
                ${citeBadge}
              </div>
              <h3 class="pub-title">${p.title}</h3>
              <div class="pub-authors">${formatAuthors(p.authors)}</div>
              <div class="pub-venue"><em>${p.venue}</em>${volStr ? `, ${volStr}` : ""}, ${p.year}.</div>
              <div class="pub-actions">
                <a class="pub-link" href="${p.url}" target="_blank" rel="noopener">IEEE Xplore ↗</a>
                <a class="pub-link" href="https://doi.org/${p.doi}" target="_blank" rel="noopener">DOI: ${p.doi}</a>
                <button type="button" class="pub-link" data-bib-id="${p.id}">${labels.copyBib}</button>
              </div>
            </article>`;
          })
          .join("");
        return `<section class="pub-year-group"><h3 class="pub-year-heading">${yr}</h3>${itemsHtml}</section>`;
      })
      .join("");

    $$("[data-bib-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-bib-id");
        const pub = data.publications.find((x) => x.id === id);
        if (!pub) return;
        $("#bib-code").textContent = buildBibtex(pub);
        $("#bib-copy-btn").textContent = currentLang === "zh" ? "复制 BibTeX" : "Copy BibTeX";
        $("#bib-modal").classList.remove("hidden");
      });
    });
  }

  // Events
  $("#lang-toggle").addEventListener("click", () => {
    currentLang = currentLang === "zh" ? "en" : "zh";
    renderProfile();
  });

  $("#pub-search").addEventListener("input", (e) => {
    currentQuery = e.target.value;
    renderPublications();
  });

  $("#mobile-menu-btn").addEventListener("click", () => {
    const nav = $("#mobile-nav");
    const isHidden = nav.classList.toggle("hidden");
    $("#mobile-menu-btn").setAttribute("aria-expanded", String(!isHidden));
  });

  $$("#mobile-nav a").forEach((a) => {
    a.addEventListener("click", () => $("#mobile-nav").classList.add("hidden"));
  });

  $$("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => $("#bib-modal").classList.add("hidden"));
  });

  $("#bib-copy-btn").addEventListener("click", async () => {
    const text = $("#bib-code").textContent;
    try {
      await navigator.clipboard.writeText(text);
      $("#bib-copy-btn").textContent = data[currentLang].labels.copied;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      $("#bib-copy-btn").textContent = data[currentLang].labels.copied;
    }
  });

  renderProfile();
})();
