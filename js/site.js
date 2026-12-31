(function () {
  const root = document.documentElement;
  const config = window.PORTFOLIO_CONFIG;
  if (!config) return;

  const arrow = '<span class="arrow" aria-hidden="true">↗</span>';

  const searchIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

  const sunIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  const moonIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 0 1 11.2 3a6.8 6.8 0 1 0 9.8 9.8Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

  const calendarIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';

  const clockIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

  const pdGlyphPath =
    "M 4 7 H 14.2 C 18.6 7 21.2 9.8 21.2 14.0 C 21.2 18.2 18.6 21.0 14.2 21.0 H 9.0 V 33 H 4 Z M 9.0 11.6 V 16.4 H 13.8 C 15.5 16.4 16.4 15.5 16.4 14.0 C 16.4 12.5 15.5 11.6 13.8 11.6 Z M 24 7 H 32.0 C 38.6 7 42.2 12.2 42.2 20.0 C 42.2 27.8 38.6 33.0 32.0 33.0 H 24 Z M 29.0 11.8 V 28.2 H 31.8 C 35.4 28.2 37.2 25.0 37.2 20.0 C 37.2 15.0 35.4 11.8 31.8 11.8 Z";

  function renderBrandMarkSvg(extraClass = "", viewBox = "0 0 56 40") {
    const cls = extraClass ? `brand-mark ${extraClass}` : "brand-mark";
    return (
      `<svg class="${cls}" viewBox="${viewBox}" width="44" height="31" fill="none" aria-hidden="true">` +
      `<path class="brand-mark__echo" fill-rule="evenodd" clip-rule="evenodd" d="${pdGlyphPath}"/>` +
      `<path class="brand-mark__glyph" fill-rule="evenodd" clip-rule="evenodd" d="${pdGlyphPath}"/>` +
      `<circle class="brand-mark__dot" cx="48.5" cy="29.5" r="3.5"/>` +
      `</svg>`
    );
  }

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function richText(str) {
    let out = escapeHTML(str);
    out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    return out;
  }

  function getLang() {
    try {
      return localStorage.getItem("portfolio-lang") === "vi" ? "vi" : "en";
    } catch (_) {
      return "en";
    }
  }

  function setLang(lang) {
    const normalized = lang === "vi" ? "vi" : "en";
    root.lang = normalized;
    try {
      localStorage.setItem("portfolio-lang", normalized);
    } catch (_) {}
  }

  function pick(val, lang) {
    if (val && typeof val === "object" && !Array.isArray(val)) {
      return val[lang] ?? val.en ?? "";
    }
    return val ?? "";
  }

  function renderLinks(links, primaryFirst) {
    if (!links?.length) return "";
    return `<div class="inline-links">${links
      .map((l, idx) => {
        const ext = l.external ? ' target="_blank" rel="noreferrer"' : "";
        const cls = primaryFirst && idx === 0 ? "btn-pop" : "btn-ghost";
        return `<a class="${cls}" href="${escapeHTML(l.href)}"${ext}>${escapeHTML(l.label)} ${arrow}</a>`;
      })
      .join("")}</div>`;
  }

  function renderParagraphs(paragraphs, extraClass = "") {
    const cls = extraClass ? `prose ${extraClass}` : "prose";
    return `<div class="${cls}">${(paragraphs || [])
      .map((p) => `<p>${richText(p)}</p>`)
      .join("")}</div>`;
  }

  function renderPageIntro(page, pills) {
    const pillHtml = pills?.length
      ? `<div class="intro-pills">${pills
          .map((p) => `<span class="meta-pill meta-pill--${p.tone}">${escapeHTML(p.label)}</span>`)
          .join("")}</div>`
      : "";
    return `
      <header class="page-intro">
        <p class="overline">${escapeHTML(page.overline)}</p>
        <h1>${escapeHTML(page.title)}</h1>
        <p class="page-intro-desc">${escapeHTML(page.description)}</p>
        ${pillHtml}
      </header>`;
  }

  function stagePillTone(id) {
    if (id === "dinesync") return "mint";
    if (id === "his-rollback") return "sand";
    if (id === "stage-1") return "green";
    if (id === "stage-2") return "sand";
    return "violet";
  }

  function renderWorkCards(items, includeDiagram) {
    const lang = getLang();
    return items
      .map((work) => {
        const loc = work[lang] || work.en || work;
        const tags = (work.tags || [])
          .map((t) => `<span class="tag-badge">${escapeHTML(t)}</span>`)
          .join("");
        const mechLabel = lang === "vi" ? "Cơ chế cốt lõi" : "Core Mechanism";
        const dossierLabel = loc.ctaLabel || (lang === "vi" ? "Xem Case Study" : "Read Case Study");
        const codeLabel = lang === "vi" ? "Mã nguồn" : "Source Code";
        const diagramHtml =
          includeDiagram && window.PORTFOLIO_DIAGRAMS
            ? window.PORTFOLIO_DIAGRAMS.renderStage(work.id, lang, { step: 1, compact: true })
            : "";

        let bodyHtml = "";
        if (work.layout === "product") {
          const highlightsHtml = (loc.highlights || [])
            .map(
              (h) => `
              <li class="product-step-item">
                <span class="product-step-num">${escapeHTML(h.num)}</span>
                <div>
                  <strong>${escapeHTML(h.title)}</strong>
                  <p>${escapeHTML(h.text)}</p>
                </div>
              </li>`
            )
            .join("");

          const sprintsHtml = (loc.sprints || [])
            .map(
              (s) => `
              <span class="sprint-chip is-${escapeHTML(s.state)}">
                <b>${escapeHTML(s.id)}</b> ${escapeHTML(s.label)}
              </span>`
            )
            .join("");

          bodyHtml = `
            <div class="work-meta">
              <span class="meta-pill meta-pill--${stagePillTone(work.id)}">${escapeHTML(loc.stage)} · ${escapeHTML(loc.status)}</span>
              <span class="work-domain">${escapeHTML(work.domain)}</span>
            </div>
            <h3 class="work-title">
              <a href="dossier.html?id=${encodeURIComponent(work.id)}">${escapeHTML(loc.title)}</a>
            </h3>
            ${loc.storyHook ? `<blockquote class="product-hook">${escapeHTML(loc.storyHook)}</blockquote>` : ""}
            <p class="work-abstract">${escapeHTML(loc.abstract)}</p>
            ${highlightsHtml ? `<ul class="product-steps">${highlightsHtml}</ul>` : ""}
            ${sprintsHtml ? `<div class="sprint-strip" aria-label="Agile sprint progress">${sprintsHtml}</div>` : ""}
            <div class="work-footer">
              <div class="tag-list">${tags}</div>
              <div class="work-actions">
                <a class="btn-pop" href="dossier.html?id=${encodeURIComponent(work.id)}">${escapeHTML(dossierLabel)} ${arrow}</a>
                ${work.codeUrl ? `<a class="btn-ghost" href="${escapeHTML(work.codeUrl)}" target="_blank" rel="noreferrer">${escapeHTML(codeLabel)} ${arrow}</a>` : ""}
              </div>
            </div>`;
        } else {
          bodyHtml = `
            <div class="work-meta">
              <span class="meta-pill meta-pill--${stagePillTone(work.id)}">${escapeHTML(loc.stage)} · ${escapeHTML(loc.status)}</span>
              <span class="work-domain">${escapeHTML(work.domain)}</span>
            </div>
            <h3 class="work-title">
              <a href="dossier.html?id=${encodeURIComponent(work.id)}">${escapeHTML(loc.title)}</a>
            </h3>
            <p class="work-abstract">${escapeHTML(loc.abstract)}</p>
            ${
              loc.mechanism
                ? `<div class="mechanism-box">
                    <div class="mechanism-box__head">
                      <span class="mechanism-box__icon" aria-hidden="true">✦</span>
                      <span>${escapeHTML(mechLabel)}</span>
                    </div>
                    <p>${escapeHTML(loc.mechanism)}</p>
                  </div>`
                : ""
            }
            <div class="work-footer">
              <div class="tag-list">${tags}</div>
              <div class="work-actions">
                <a class="btn-pop" href="dossier.html?id=${encodeURIComponent(work.id)}">${escapeHTML(dossierLabel)} ${arrow}</a>
                ${work.codeUrl ? `<a class="btn-ghost" href="${escapeHTML(work.codeUrl)}" target="_blank" rel="noreferrer">${escapeHTML(codeLabel)} ${arrow}</a>` : ""}
              </div>
            </div>`;
        }

        const extraCls = work.layout === "product" ? " work-card--product" : "";
        if (diagramHtml) {
          return `
          <article class="work-card work-card--split${extraCls}" data-category="${escapeHTML(work.category)}">
            <div class="work-card__info">${bodyHtml}</div>
            <div class="work-card__visual">${diagramHtml}</div>
          </article>`;
        }

        return `
          <article class="work-card${extraCls}" data-category="${escapeHTML(work.category)}">
            ${bodyHtml}
          </article>`;
      })
      .join("");
  }

  function renderWorksGroups(items, filter, lang) {
    const page = config.pages.works[lang] || config.pages.works.en;
    const g = page.groups || {};
    if (filter === "all") {
      const productWorks = items.filter((w) => w.layout === "product");
      const enterpriseWorks = items.filter((w) => w.category === "enterprise");
      const ewalletWorks = items.filter((w) => w.layout !== "product" && w.category !== "enterprise");
      const groups = [];
      if (productWorks.length) {
        groups.push(`
          <div class="works-group">
            <div class="section-head">
              <h2>${escapeHTML(g.productTitle || "End-to-End Product")}</h2>
              <span class="section-count">${escapeHTML(g.productSub || "01")}</span>
            </div>
            <div class="works-stack">${renderWorkCards(productWorks, true)}</div>
          </div>`);
      }
      if (enterpriseWorks.length) {
        groups.push(`
          <div class="works-group">
            <div class="section-head">
              <h2>${escapeHTML(g.enterpriseTitle || "Enterprise Systems & Go-Live Adoption")}</h2>
              <span class="section-count">${escapeHTML(g.enterpriseSub || "02 · Enterprise HIS")}</span>
            </div>
            <div class="works-stack">${renderWorkCards(enterpriseWorks, true)}</div>
          </div>`);
      }
      if (ewalletWorks.length) {
        groups.push(`
          <div class="works-group">
            <div class="section-head">
              <h2>${escapeHTML(g.ewalletTitle || "E-Wallet Payment Suite")}</h2>
              <span class="section-count">${escapeHTML(g.ewalletSub || "03")}</span>
            </div>
            <div class="works-stack">${renderWorkCards(ewalletWorks, true)}</div>
          </div>`);
      }
      return groups.join("");
    }
    return `<div class="works-stack">${renderWorkCards(items, true)}</div>`;
  }

  function renderAbout() {
    const lang = getLang();
    const page = config.pages.about[lang] || config.pages.about.en;
    const site = config.site;
    document.title = page.metaTitle;

    const nowRows = (page.now || [])
      .map(
        (item) => `
        <div class="now-tile">
          <time>${escapeHTML(item.label)}</time>
          <p>${richText(item.text)}</p>
        </div>`
      )
      .join("");

    const heroPills =
      lang === "vi"
        ? [
            { label: "Xây dựng Sản phẩm số", tone: "green" },
            { label: "Khám phá & Bản mẫu UX", tone: "violet" },
            { label: "Thanh toán & Hệ thống FinTech", tone: "sand" },
            { label: "Phân tích SQL & Dữ liệu", tone: "mint" }
          ]
        : [
            { label: "Building Products", tone: "green" },
            { label: "Discovery & UX Prototyping", tone: "violet" },
            { label: "FinTech & Payment Systems", tone: "sand" },
            { label: "SQL & Product Analytics", tone: "mint" }
          ];

    const heroActions = (page.introductionLinks || [])
      .map((l, idx) => {
        const ext = l.external ? ' target="_blank" rel="noreferrer"' : "";
        const cls = idx === 0 ? "btn-pop" : "btn-ghost";
        return `<a class="${cls}" href="${escapeHTML(l.href)}"${ext}>${escapeHTML(l.label)} ${arrow}</a>`;
      })
      .join("");

    const experienceHtml = (page.experience || [])
      .map(
        (exp) => `
        <article class="exp-item">
          <div class="exp-head">
            <div>
              <h3>${escapeHTML(exp.org)}</h3>
              <p class="exp-role">
                <span>${escapeHTML(exp.role)}</span>
                ${exp.employmentType ? `<span class="exp-type">${escapeHTML(exp.employmentType)}</span>` : ""}
              </p>
            </div>
            <span class="exp-period">${escapeHTML(exp.period)} · ${escapeHTML(exp.location)}</span>
          </div>
          <ul class="exp-bullets">
            ${(exp.bullets || []).map((b) => `<li>${richText(b)}</li>`).join("")}
          </ul>
        </article>`
      )
      .join("");

    const educationHtml = (page.education || [])
      .map(
        (edu) => `
        <article class="edu-card ${edu.primary ? "is-primary" : ""}">
          <div class="edu-head">
            <h3>${escapeHTML(edu.school)}</h3>
            <span class="exp-period">${escapeHTML(edu.period)} · ${escapeHTML(edu.location)}</span>
          </div>
          <p class="edu-degree">${escapeHTML(edu.degree)}</p>
          ${edu.badge ? `<span class="edu-badge">${escapeHTML(edu.badge)}</span>` : ""}
          ${
            edu.coursework?.length
              ? `<div class="tag-list edu-tags">${edu.coursework.map((c) => `<span class="tag-badge">${escapeHTML(c)}</span>`).join("")}</div>`
              : ""
          }
        </article>`
      )
      .join("");

    const credentialsHtml = (page.credentials || [])
      .map(
        (cred) => `
        <article class="cred-card">
          <div class="cred-head">
            <h4>${escapeHTML(cred.title)}</h4>
            <span class="cred-date">${escapeHTML(cred.date)}</span>
          </div>
          <p class="cred-issuer">${escapeHTML(cred.issuer)}</p>
          <p class="cred-summary">${escapeHTML(cred.summary)}</p>
        </article>`
      )
      .join("");

    return `
      <section class="intro-sheet">
        <div class="intro-main">
          <p class="overline">${escapeHTML(page.overline)}</p>
          <h1>${escapeHTML(site.name)}</h1>
          <p class="role">${escapeHTML(pick(site.role, lang))}</p>
          ${page.heroSummary ? `<p class="hero-summary">${escapeHTML(page.heroSummary)}</p>` : ""}
          <div class="intro-pills">
            ${heroPills.map((p) => `<span class="meta-pill meta-pill--${p.tone}">${escapeHTML(p.label)}</span>`).join("")}
          </div>
          ${heroActions ? `<div class="hero-actions">${heroActions}</div>` : ""}
        </div>
        <div class="intro-aside">
          <div class="avatar-frame">
            <img class="avatar" src="${escapeHTML(site.profileImage)}" width="176" height="176" alt="${escapeHTML(site.name)}">
          </div>
          <p class="avatar-meta">${escapeHTML(page.heroLocation || pick(site.location, lang))}</p>
        </div>
      </section>

      <section class="paper-sheet">
        <div class="section-head">
          <h2>${escapeHTML(page.greeting)}</h2>
          <span class="section-count">01 · ${lang === "vi" ? "Hồ sơ" : "Profile"}</span>
        </div>
        ${renderParagraphs(page.introduction, "prose--greeting")}
      </section>

      <section class="paper-sheet">
        <div class="section-head">
          <h2>${escapeHTML(page.nowTitle)}</h2>
          <span class="section-count">02 · ${(page.now || []).length} ${lang === "vi" ? "trọng tâm" : "tracks"}</span>
        </div>
        <div class="now-grid">${nowRows}</div>
      </section>

      <section class="paper-sheet">
        <div class="section-head">
          <h2>${escapeHTML(page.experienceTitle || "Experience")}</h2>
          <span class="section-count">03 · ${(page.experience || []).length} ${lang === "vi" ? "vị trí" : "roles"}</span>
        </div>
        <div class="exp-timeline">${experienceHtml}</div>
      </section>

      <section class="paper-sheet">
        <div class="section-head">
          <h2>${escapeHTML(page.educationTitle || "Education")}</h2>
          <span class="section-count">04 · ${lang === "vi" ? `UEH · ${(page.credentials || []).length} chứng chỉ` : `UEH · ${(page.credentials || []).length} credentials`}</span>
        </div>
        <div class="edu-grid">${educationHtml}</div>
        ${
          credentialsHtml
            ? `<div class="cred-block">
                <h3 class="cred-label">${escapeHTML(page.credentialsTitle || "Certifications & Awards")}</h3>
                <div class="cred-grid">${credentialsHtml}</div>
              </div>`
            : ""
        }
      </section>

      <div class="about-split">
        <section class="paper-sheet">
          <div class="section-head">
            <h2>${escapeHTML(page.exploreTitle)}</h2>
            <span class="section-count">05 · ⌘K</span>
          </div>
          <p class="prose">${richText(page.explore)}</p>
        </section>
        <section class="paper-sheet">
          <div class="section-head">
            <h2>${escapeHTML(page.reachTitle)}</h2>
            <span class="section-count">06 · ${lang === "vi" ? "Trực tiếp" : "Direct"}</span>
          </div>
          ${page.reachNote ? `<p class="prose">${richText(page.reachNote)}</p>` : ""}
          ${renderLinks(page.reachLinks, true)}
        </section>
      </div>
      <div data-site-footer></div>`;
  }

  function renderPractice() {
    const lang = getLang();
    const page = config.pages.practice[lang] || config.pages.practice.en;
    document.title = page.metaTitle;

    const directions = (page.directions || [])
      .map(
        (d) => `
        <article class="direction-card">
          <div class="direction-badge">
            <span class="direction-num">${escapeHTML(d.number)}</span>
            <small>${escapeHTML(d.title)}</small>
          </div>
          <h3>${escapeHTML(d.question)}</h3>
          <p>${escapeHTML(d.detail)}</p>
        </article>`
      )
      .join("");

    const pills =
      lang === "vi"
        ? [
            { label: "3 trụ cột", tone: "green" },
            { label: "Discovery → Delivery → Data", tone: "violet" },
            { label: "PRD · Figma · Gherkin AC", tone: "sand" },
            { label: "SQL · Python Analytics", tone: "mint" }
          ]
        : [
            { label: "3 core pillars", tone: "green" },
            { label: "Discovery → Delivery → Data", tone: "violet" },
            { label: "PRD · Figma · Gherkin AC", tone: "sand" },
            { label: "SQL · Python Analytics", tone: "mint" }
          ];

    return `
      ${renderPageIntro(page, pills)}
      <section class="paper-sheet">
        <div class="section-head">
          <h2>${escapeHTML(page.listTitle)}</h2>
          <span class="section-count">01 · I – III</span>
        </div>
        <div class="directions-grid">${directions}</div>
      </section>
      <section class="paper-sheet">
        <div class="section-head">
          <h2>${escapeHTML(page.worksTitle)}</h2>
          <span class="section-count">02 · ${config.works.length} ${lang === "vi" ? "dự án" : "works"}</span>
        </div>
        <div class="works-stack">${renderWorkCards(config.works, true)}</div>
      </section>
      <section class="paper-sheet">
        <div class="section-head">
          <h2>${escapeHTML(page.methodTitle)}</h2>
          <span class="section-count">03 · ${lang === "vi" ? "Phương pháp" : "Method"}</span>
        </div>
        ${renderParagraphs(page.method)}
        ${renderLinks(page.methodLinks, true)}
      </section>
      <div data-site-footer></div>`;
  }

  function renderWorks() {
    const lang = getLang();
    const page = config.pages.works[lang] || config.pages.works.en;
    const f = page.filters || {};
    document.title = page.metaTitle;

    const pills =
      lang === "vi"
        ? [
            { label: `${config.works.length} Dự án chọn lọc`, tone: "green" },
            { label: "Sơ đồ tương tác", tone: "violet" },
            { label: "Sản phẩm 0→1 · FinTech · HIS", tone: "mint" },
            { label: "PRD · UX Flow · SQL", tone: "sand" }
          ]
        : [
            { label: `${config.works.length} Selected Works`, tone: "green" },
            { label: "Interactive Diagrams", tone: "violet" },
            { label: "0→1 Product · FinTech · HIS", tone: "mint" },
            { label: "PRD · UX Flow · SQL", tone: "sand" }
          ];

    return `
      ${renderPageIntro(page, pills)}
      <section>
        <div class="filter-bar" role="tablist" aria-label="Filter system works">
          <button class="filter-pill is-active" data-filter="all" type="button" role="tab" aria-selected="true">${escapeHTML(f.all || "All Works")}</button>
          <button class="filter-pill" data-filter="product" type="button" role="tab" aria-selected="false">${escapeHTML(f.product || "Product & FinTech")}</button>
          <button class="filter-pill" data-filter="enterprise" type="button" role="tab" aria-selected="false">${escapeHTML(f.enterprise || "Enterprise & HIS")}</button>
          <button class="filter-pill" data-filter="architecture" type="button" role="tab" aria-selected="false">${escapeHTML(f.architecture || "Architecture & Spec")}</button>
          <button class="filter-pill" data-filter="ux-uat" type="button" role="tab" aria-selected="false">${escapeHTML(f["ux-uat"] || "Checkout UX & UAT")}</button>
          <button class="filter-pill" data-filter="analytics" type="button" role="tab" aria-selected="false">${escapeHTML(f.analytics || "SQL & Risk BI")}</button>
        </div>
        <div class="works-mount" id="worksMount">${renderWorksGroups(config.works, "all", lang)}</div>
      </section>
      <div data-site-footer></div>`;
  }

  const NOTES_PER_PAGE = 5;
  const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function formatNoteDate(iso, lang) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").trim());
    if (!m) return "";
    const [, yyyy, mm, dd] = m;
    if (lang === "vi") return `${dd}/${mm}/${yyyy}`;
    const mon = EN_MONTHS[Number(mm) - 1] || mm;
    return `${mon} ${Number(dd)}, ${yyyy}`;
  }

  function estimateReadMinutes(doc, lang) {
    if (!doc) return 1;
    const parts = [...(doc.paragraphs || [])];
    for (const s of doc.sections || []) {
      if (s.heading) parts.push(s.heading);
      parts.push(...(s.paragraphs || []), ...(s.bullets || []));
      if (s.callout?.title) parts.push(s.callout.title);
      if (s.callout?.text) parts.push(s.callout.text);
      if (s.table) {
        parts.push(...(s.table.headers || []));
        for (const r of s.table.rows || []) parts.push(...r);
      }
    }
    const words = parts.join(" ").trim().split(/\s+/).filter(Boolean).length;
    const wpm = lang === "vi" ? 200 : 180;
    return Math.max(1, Math.ceil(words / wpm));
  }

  function formatReadTime(doc, lang) {
    const mins = estimateReadMinutes(doc, lang);
    return lang === "vi" ? `${mins} phút đọc` : `${mins} min read`;
  }

  function getNoteFormat(n) {
    return n?.format === "blog" ? "blog" : "note";
  }

  function getNoteFormatLabel(format, lang) {
    if (format === "blog") return "Blog";
    return lang === "vi" ? "Ghi chép" : "Field Note";
  }

  function formatNotesSectionCount(filter, total, lang) {
    const padded = String(total).padStart(2, "0");
    if (filter === "blog") return `01 · ${padded} blog`;
    if (filter === "note") return `01 · ${padded} ${lang === "vi" ? "ghi chép" : "notes"}`;
    return `01 · ${padded} ${lang === "vi" ? "bài viết" : "essays"}`;
  }

  function getNotesPageState(requestedPage, requestedFilter) {
    const rawFilter =
      requestedFilter != null
        ? String(requestedFilter)
        : String(new URLSearchParams(window.location.search).get("type") || "all");
    const filter = rawFilter === "blog" || rawFilter === "note" ? rawFilter : "all";

    const indexedNotes = (config.notes || []).map((note, globalIdx) => ({ note, globalIdx }));
    const filtered =
      filter === "all"
        ? indexedNotes
        : indexedNotes.filter((item) => getNoteFormat(item.note) === filter);

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / NOTES_PER_PAGE));
    const rawPage =
      requestedPage != null
        ? Number(requestedPage)
        : Number(new URLSearchParams(window.location.search).get("page") || 1);
    const page = Number.isFinite(rawPage)
      ? Math.min(Math.max(Math.trunc(rawPage), 1), totalPages)
      : 1;
    const startIdx = (page - 1) * NOTES_PER_PAGE;
    const slice = filtered.slice(startIdx, startIdx + NOTES_PER_PAGE);
    const endIdx = startIdx + slice.length;
    return { filter, total, totalPages, page, startIdx, endIdx, slice };
  }

  function buildNotesPager(state, lang, position) {
    if (state.totalPages <= 1) return "";
    const fromStr = String(state.startIdx + 1).padStart(2, "0");
    const toStr = String(state.endIdx).padStart(2, "0");
    const totalStr = String(state.total).padStart(2, "0");
    const metaText =
      lang === "vi"
        ? `Trang ${state.page} / ${state.totalPages} · ${fromStr}–${toStr} / ${totalStr}`
        : `Page ${state.page} / ${state.totalPages} · ${fromStr}–${toStr} of ${totalStr}`;

    const pageBtns = [];
    for (let p = 1; p <= state.totalPages; p += 1) {
      const active = p === state.page;
      pageBtns.push(
        `<button class="notes-pager__btn notes-pager__btn--num${active ? " is-active" : ""}" type="button" data-notes-page="${p}" data-pager-pos="${position}"${active ? ' aria-current="page"' : ""}>${p}</button>`
      );
    }

    return `
      <nav class="notes-pager notes-pager--${position}" aria-label="${lang === "vi" ? "Phân trang danh mục bài viết" : "Field notes pagination"}">
        <span class="notes-pager__meta">${escapeHTML(metaText)}</span>
        <div class="notes-pager__controls">
          <button class="notes-pager__btn" type="button" data-notes-page="${state.page - 1}" data-pager-pos="${position}"${state.page <= 1 ? " disabled" : ""}>${lang === "vi" ? "← Trước" : "← Prev"}</button>
          ${pageBtns.join("")}
          <button class="notes-pager__btn" type="button" data-notes-page="${state.page + 1}" data-pager-pos="${position}"${state.page >= state.totalPages ? " disabled" : ""}>${lang === "vi" ? "Tiếp →" : "Next →"}</button>
        </div>
      </nav>`;
  }

  function renderNotesArchiveBody(requestedPage, lang, requestedFilter) {
    const state = getNotesPageState(requestedPage, requestedFilter);
    const tones = ["green", "violet", "sand", "mint"];
    const list = state.slice
      .map(({ note: n, globalIdx }) => {
        const localized = n[lang] || n.en;
        const fmt = getNoteFormat(n);
        const fmtLabel = getNoteFormatLabel(fmt, lang);
        const tone = tones[globalIdx % tones.length];
        const dateText = formatNoteDate(n.publishedAt, lang);
        const readTimeText = formatReadTime(localized, lang);
        const ctaText =
          fmt === "blog"
            ? lang === "vi"
              ? "Đọc bài blog"
              : "Read blog"
            : lang === "vi"
              ? "Đọc ghi chép"
              : "Read note";
        return `
          <article class="note-card">
            <span class="note-num note-num--${tone}">${escapeHTML(n.number)}</span>
            <div>
              <div class="note-card__top">
                <div class="note-card__eyebrow">
                  <span class="note-format-badge is-${fmt}">${escapeHTML(fmtLabel)}</span>
                  <small>${escapeHTML(pick(n.category, lang))}</small>
                </div>
                <span class="note-card__meta">
                  ${dateText ? `<time datetime="${escapeHTML(n.publishedAt)}">${escapeHTML(dateText)}</time><span aria-hidden="true">·</span>` : ""}
                  <span>${escapeHTML(readTimeText)}</span>
                </span>
              </div>
              <a href="note.html?id=${encodeURIComponent(n.id)}">
                <h3>${escapeHTML(localized.title)}</h3>
              </a>
              <p>${escapeHTML(localized.summary)}</p>
              <a class="btn-ghost" href="note.html?id=${encodeURIComponent(n.id)}">
                ${ctaText} ${arrow}
              </a>
            </div>
          </article>`;
      })
      .join("");

    return `
      ${buildNotesPager(state, lang, "top")}
      <div class="notes-grid">${list}</div>
      ${buildNotesPager(state, lang, "bottom")}`;
  }

  function renderNotes() {
    const lang = getLang();
    const page = config.pages.notes[lang] || config.pages.notes.en;
    document.title = page.metaTitle;

    const allNotes = config.notes || [];
    const allCount = allNotes.length;
    const blogCount = allNotes.filter((n) => getNoteFormat(n) === "blog").length;
    const noteCount = allCount - blogCount;
    const initialState = getNotesPageState(null, null);
    const f = page.filters || {};

    const pills =
      lang === "vi"
        ? [
            { label: `${blogCount} Blog · ${noteCount} Ghi chép`, tone: "violet" },
            { label: "Song ngữ EN / VI", tone: "mint" },
            { label: "Tư duy Sản phẩm · UX", tone: "green" },
            { label: "FinTech · Applied AI", tone: "sand" }
          ]
        : [
            { label: `${blogCount} Blog · ${noteCount} Notes`, tone: "violet" },
            { label: "Bilingual EN / VI", tone: "mint" },
            { label: "Product Thinking · UX", tone: "green" },
            { label: "FinTech · Applied AI", tone: "sand" }
          ];

    const filterBtns = [
      { key: "all", label: `${f.all || (lang === "vi" ? "Tất cả" : "All Writing")} (${allCount})` },
      { key: "blog", label: `${f.blog || (lang === "vi" ? "Blog chuyên sâu" : "Blog Essays")} (${blogCount})` },
      { key: "note", label: `${f.note || (lang === "vi" ? "Ghi chép ngắn" : "Field Notes")} (${noteCount})` }
    ]
      .map((btn) => {
        const active = initialState.filter === btn.key;
        return `<button class="filter-pill${active ? " is-active" : ""}" data-notes-filter="${btn.key}" type="button" role="tab" aria-selected="${active}">${escapeHTML(btn.label)}</button>`;
      })
      .join("");

    return `
      ${renderPageIntro(page, pills)}
      <section class="paper-sheet" id="notesArchive">
        <div class="section-head">
          <h2>${escapeHTML(page.archiveTitle || (lang === "vi" ? "Danh mục bài viết" : "Archive"))}</h2>
          <span class="section-count" id="notesSectionCount">${escapeHTML(formatNotesSectionCount(initialState.filter, initialState.total, lang))}</span>
        </div>
        <div class="filter-bar notes-filter-bar" role="tablist" aria-label="${lang === "vi" ? "Lọc dạng bài viết" : "Filter writing format"}">${filterBtns}</div>
        <div id="notesArchiveMount">${renderNotesArchiveBody(initialState.page, lang, initialState.filter)}</div>
      </section>
      <div data-site-footer></div>`;
  }

  function renderStack() {
    const lang = getLang();
    const page = config.pages.stack[lang] || config.pages.stack.en;
    document.title = page.metaTitle;

    const totalTools = (page.categories || []).reduce((acc, c) => acc + (c.items?.length || 0), 0);
    const rows = (page.categories || [])
      .map((cat) => {
        const badges = (cat.items || [])
          .map((item) => `<span class="tag-badge">${escapeHTML(item)}</span>`)
          .join("");
        return `
          <article class="stack-card">
            <span class="stack-code">${escapeHTML(cat.code)}</span>
            <h3>${escapeHTML(cat.title)}</h3>
            <p>${escapeHTML(cat.description)}</p>
            <div class="tag-list">${badges}</div>
          </article>`;
      })
      .join("");

    const pills =
      lang === "vi"
        ? [
            { label: `${(page.categories || []).length} nhóm năng lực`, tone: "green" },
            { label: `${totalTools} công cụ & chuẩn`, tone: "sand" },
            { label: "Product · UX · QA", tone: "violet" },
            { label: "SQL · Python · APIs", tone: "mint" }
          ]
        : [
            { label: `${(page.categories || []).length} core domains`, tone: "green" },
            { label: `${totalTools} tools & standards`, tone: "sand" },
            { label: "Product · UX · QA", tone: "violet" },
            { label: "SQL · Python · APIs", tone: "mint" }
          ];

    return `
      ${renderPageIntro(page, pills)}
      <section class="paper-sheet">
        <div class="section-head">
          <h2>${escapeHTML(page.sectionTitle || "Domains & Tooling")}</h2>
          <span class="section-count">01 · ${totalTools} ${lang === "vi" ? "công cụ" : "tools"}</span>
        </div>
        <div class="stack-grid">${rows}</div>
      </section>
      <div data-site-footer></div>`;
  }

  function renderProductDossierBody(doc, lang) {
    const story = doc.storySection;
    const decisions = doc.decisionsSection;
    const craft = doc.craftSection;
    const roadmap = doc.roadmapSection;

    const storyHtml = story
      ? `
      <section class="case-section">
        <div class="section-head">
          <h2>${escapeHTML(story.sectionTitle || story.kicker)}</h2>
          <span class="section-count">${escapeHTML(story.pill || "01")}</span>
        </div>
        <p class="case-subhead">${escapeHTML(story.heading)}</p>
        <p class="case-intro">${escapeHTML(story.intro)}</p>
        <div class="story-grid">
          ${(story.cards || [])
            .map(
              (c) => `
            <article class="story-card">
              <span class="story-time">${escapeHTML(c.time)}</span>
              <h3>${escapeHTML(c.title)}</h3>
              <p>${escapeHTML(c.text)}</p>
            </article>`
            )
            .join("")}
        </div>
        ${
          story.comparisonRows?.length
            ? `<div class="compare-block">
                <h3 class="compare-title">${escapeHTML(story.comparisonTitle)}</h3>
                <div class="compare-table-wrap">
                  <table class="compare-table">
                    <thead>
                      <tr>
                        ${(story.comparisonHeaders || [])
                          .map((h, i) => `<th${i === 1 ? ' class="is-highlight"' : ""}>${escapeHTML(h)}</th>`)
                          .join("")}
                      </tr>
                    </thead>
                    <tbody>
                      ${story.comparisonRows
                        .map(
                          (row) => `
                        <tr>
                          ${row
                            .map((cell, i) => `<td${i === 1 ? ' class="is-highlight"' : ""}>${escapeHTML(cell)}</td>`)
                            .join("")}
                        </tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>
              </div>`
            : ""
        }
      </section>`
      : "";

    const decisionsHtml = decisions
      ? `
      <section class="case-section">
        <div class="section-head">
          <h2>${escapeHTML(decisions.sectionTitle || decisions.kicker)}</h2>
          <span class="section-count">${escapeHTML(decisions.pill || "02")}</span>
        </div>
        <p class="case-subhead">${escapeHTML(decisions.heading)}</p>
        <p class="case-intro">${escapeHTML(decisions.intro)}</p>
        <div class="decision-grid">
          ${(decisions.items || [])
            .map(
              (item) => `
            <article class="decision-card">
              <span class="decision-num">${escapeHTML(item.num)}</span>
              <h3>${escapeHTML(item.title)}</h3>
              <p>${escapeHTML(item.text)}</p>
            </article>`
            )
            .join("")}
        </div>
      </section>`
      : "";

    const craftHtml = craft
      ? `
      <section class="case-section">
        <div class="section-head">
          <h2>${escapeHTML(craft.sectionTitle || craft.kicker)}</h2>
          <span class="section-count">${escapeHTML(craft.pill || "03")}</span>
        </div>
        <p class="case-subhead">${escapeHTML(craft.heading)}</p>
        <p class="case-intro">${escapeHTML(craft.intro)}</p>
        <div class="craft-grid">
          ${(craft.pillars || [])
            .map(
              (p) => `
            <article class="craft-card">
              <span class="craft-label">${escapeHTML(p.label)}</span>
              <h3>${escapeHTML(p.title)}</h3>
              <p>${escapeHTML(p.text)}</p>
            </article>`
            )
            .join("")}
        </div>
        ${
          craft.artifacts?.length
            ? `<div class="artifact-box">
                <h3>${escapeHTML(craft.artifactsTitle)}</h3>
                <div class="artifact-links">
                  ${craft.artifacts
                    .map(
                      (a) => `<a class="btn-ghost" href="${escapeHTML(a.href)}" target="_blank" rel="noreferrer">${escapeHTML(a.label)} ${arrow}</a>`
                    )
                    .join("")}
                </div>
              </div>`
            : ""
        }
        ${
          craft.code
            ? `<details class="code-disclosure">
                <summary>${escapeHTML(craft.codeToggleLabel || "View rounding logic")}</summary>
                <div class="code-window">
                  <div class="code-window-bar">
                    <span class="code-lang">${escapeHTML(craft.codeLang || "javascript")}</span>
                    <button class="code-copy-btn" type="button">${lang === "vi" ? "Sao chép" : "Copy"}</button>
                  </div>
                  <pre><code>${escapeHTML(craft.code)}</code></pre>
                </div>
              </details>`
            : ""
        }
      </section>`
      : "";

    const roadmapHtml = roadmap
      ? `
      <section class="case-section">
        <div class="section-head">
          <h2>${escapeHTML(roadmap.sectionTitle || roadmap.kicker)}</h2>
          <span class="section-count">${escapeHTML(roadmap.pill || "04")}</span>
        </div>
        <p class="case-subhead">${escapeHTML(roadmap.heading)}</p>
        <p class="case-intro">${escapeHTML(roadmap.intro)}</p>
        <div class="roadmap-grid">
          ${(roadmap.sprints || [])
            .map(
              (s) => `
            <article class="roadmap-card is-${escapeHTML(s.status)}">
              <div class="roadmap-card__top">
                <span class="roadmap-tag">${escapeHTML(s.tag)}</span>
                <span class="roadmap-status is-${escapeHTML(s.status)}">${escapeHTML(s.statusLabel)}</span>
              </div>
              <h3>${escapeHTML(s.title)}</h3>
              <p>${escapeHTML(s.text)}</p>
              ${
                s.href
                  ? `<a class="roadmap-link" href="${escapeHTML(s.href)}" target="_blank" rel="noreferrer">${escapeHTML(s.linkLabel || "Release ↗")}</a>`
                  : ""
              }
            </article>`
            )
            .join("")}
        </div>
      </section>`
      : "";

    return `<div class="product-case-body">${storyHtml}${decisionsHtml}${craftHtml}${roadmapHtml}</div>`;
  }

  function renderDossier() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || "stage-1";
    const entry = config.dossiers[id] || config.dossiers["stage-1"];
    const lang = getLang();
    const doc = entry[lang] || entry.en;
    document.title = `${doc.title} — ${config.site.name}`;

    const keys = Object.keys(config.dossiers);
    const idx = Math.max(keys.indexOf(id), 0);
    const prevKey = keys[idx - 1] || null;
    const nextKey = keys[idx + 1] || null;

    const isProduct = entry.layout === "product";
    const diagramHtml = window.PORTFOLIO_DIAGRAMS
      ? window.PORTFOLIO_DIAGRAMS.renderStage(id, lang, { step: isProduct ? 0 : 0, compact: false })
      : "";

    const bodyHtml = isProduct
      ? renderProductDossierBody(doc, lang)
      : `<div class="article-body">${(doc.sections || [])
          .map((sec, sIdx) => {
            const paras = (sec.paragraphs || [])
              .map((p) => `<p>${escapeHTML(p)}</p>`)
              .join("");
            const bullets = sec.bullets?.length
              ? `<ul>${sec.bullets.map((b) => `<li>${escapeHTML(b)}</li>`).join("")}</ul>`
              : "";
            const tableBlock = sec.table
              ? `<div class="compare-block">
                  ${sec.table.caption ? `<h3 class="compare-title">${escapeHTML(sec.table.caption)}</h3>` : ""}
                  <div class="compare-table-wrap">
                    <table class="compare-table">
                      <thead>
                        <tr>${(sec.table.headers || []).map((h) => `<th>${escapeHTML(h)}</th>`).join("")}</tr>
                      </thead>
                      <tbody>
                        ${(sec.table.rows || [])
                          .map(
                            (row) => `<tr>${row.map((cell) => `<td>${escapeHTML(cell)}</td>`).join("")}</tr>`
                          )
                          .join("")}
                      </tbody>
                    </table>
                  </div>
                </div>`
              : "";
            const callout = sec.callout
              ? `<div class="callout">
                  <div class="callout-header">
                    <span class="callout-badge" aria-hidden="true">✦</span>
                    <span>${escapeHTML(sec.callout.title)}</span>
                  </div>
                  <p>${escapeHTML(sec.callout.text)}</p>
                </div>`
              : "";
            const codeBlock = sec.code
              ? `<div class="code-window">
                  <div class="code-window-bar">
                    <span class="code-lang">${escapeHTML(sec.codeLang || "code")}</span>
                    <button class="code-copy-btn" type="button">${lang === "vi" ? "Sao chép" : "Copy"}</button>
                  </div>
                  <pre><code>${escapeHTML(sec.code)}</code></pre>
                </div>`
              : "";
            return `<div class="section-head section-head--article"><h2>${escapeHTML(sec.heading)}</h2><span class="section-count">0${sIdx + 1}</span></div>${paras}${callout}${bullets}${tableBlock}${codeBlock}`;
          })
          .join("")}</div>`;

    const prevDoc = prevKey ? config.dossiers[prevKey][lang] : null;
    const nextDoc = nextKey ? config.dossiers[nextKey][lang] : null;

    return `
      <div class="article-toolbar">
        <a class="btn-ghost" href="works.html">← ${lang === "vi" ? "Quay lại dự án" : "Back to works"}</a>
        ${entry.codeUrl ? `<a class="btn-pop" href="${escapeHTML(entry.codeUrl)}" target="_blank" rel="noreferrer">GitHub Repository ${arrow}</a>` : ""}
      </div>
      <article class="article-sheet${isProduct ? " article-sheet--product" : ""}">
        <header class="article-header">
          <p class="overline">${escapeHTML(doc.overline)}</p>
          <h1>${escapeHTML(doc.title)}</h1>
          <p class="article-lead">${escapeHTML(doc.lead)}</p>
          <div class="article-meta">
            <span class="article-meta-label">${escapeHTML(doc.meta)}</span>
            <span class="meta-pill meta-pill--${stagePillTone(id)}">${id.toUpperCase()}</span>
          </div>
        </header>
        ${diagramHtml}
        ${bodyHtml}
        <nav class="article-neighbors" aria-label="Dossier navigation">
          ${
            prevDoc
              ? `<a class="neighbor-card" href="dossier.html?id=${encodeURIComponent(prevKey)}"><small>← ${lang === "vi" ? "Case Study trước" : "Previous Case Study"}</small><strong>${escapeHTML(prevDoc.title)}</strong></a>`
              : `<div></div>`
          }
          ${
            nextDoc
              ? `<a class="neighbor-card neighbor-card--next" href="dossier.html?id=${encodeURIComponent(nextKey)}"><small>${lang === "vi" ? "Case Study tiếp" : "Next Case Study"} →</small><strong>${escapeHTML(nextDoc.title)}</strong></a>`
              : `<div></div>`
          }
        </nav>
      </article>
      <div data-site-footer></div>`;
  }

  function renderNote() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || config.notes[0].id;
    const notes = config.notes || [];
    const idx = Math.max(notes.findIndex((n) => n.id === id), 0);
    const note = notes[idx];
    const lang = getLang();
    const doc = note[lang] || note.en;
    document.title = `${doc.title} — ${config.site.name}`;

    const prev = notes[idx - 1] || null;
    const next = notes[idx + 1] || null;

    const leadParagraphsHtml = (doc.paragraphs || [])
      .map((p) => `<p>${richText(p)}</p>`)
      .join("");

    const tocItems = [];
    const sectionsHtml = (doc.sections || [])
      .map((sec, sIdx) => {
        const secNum = String(sIdx + 1).padStart(2, "0");
        const secId = `sec-${secNum}`;
        if (sec.heading) {
          tocItems.push({ id: secId, num: secNum, label: sec.heading });
        }
        const headingHtml = sec.heading
          ? `<div class="section-head section-head--article" id="${secId}"><h2>${escapeHTML(sec.heading)}</h2><span class="section-count">${secNum}</span></div>`
          : "";
        const parasHtml = (sec.paragraphs || []).map((p) => `<p>${richText(p)}</p>`).join("");
        const bulletsHtml = sec.bullets?.length
          ? `<ul>${sec.bullets.map((b) => `<li>${richText(b)}</li>`).join("")}</ul>`
          : "";
        const calloutHtml = sec.callout
          ? `<div class="callout">
              <div class="callout-header">
                <span class="callout-badge" aria-hidden="true">✦</span>
                <span>${escapeHTML(sec.callout.title)}</span>
              </div>
              <p>${richText(sec.callout.text)}</p>
            </div>`
          : "";
        const tableHtml = sec.table
          ? `<div class="compare-table-wrap note-table-wrap">
              <table class="compare-table">
                <thead>
                  <tr>${(sec.table.headers || []).map((h) => `<th>${escapeHTML(h)}</th>`).join("")}</tr>
                </thead>
                <tbody>
                  ${(sec.table.rows || [])
                    .map(
                      (row) =>
                        `<tr>${row.map((cell) => `<td>${richText(cell)}</td>`).join("")}</tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>`
          : "";
        return `${headingHtml}${parasHtml}${calloutHtml}${bulletsHtml}${tableHtml}`;
      })
      .join("");

    const relatedHtml = note.relatedWork
      ? `<div class="note-related">
          <span>${lang === "vi" ? "Dự án liên quan" : "Related Dossier"}</span>
          <a class="btn-ghost" href="${escapeHTML(note.relatedWork.href)}">${escapeHTML(pick(note.relatedWork.label, lang))} ${arrow}</a>
        </div>`
      : "";

    const safeRefs = (doc.references || []).filter(
      (r) => typeof r?.href === "string" && r.href.startsWith("https://")
    );
    const refsHtml = safeRefs.length
      ? `<section class="note-refs" id="note-refs">
          <h3 class="note-refs__title">${lang === "vi" ? "Nguồn tham khảo" : "References"}</h3>
          <ul>
            ${safeRefs
              .map(
                (r) =>
                  `<li><a href="${escapeHTML(r.href)}" target="_blank" rel="noreferrer">${escapeHTML(r.label)}</a></li>`
              )
              .join("")}
          </ul>
        </section>`
      : "";

    const fmt = getNoteFormat(note);
    const fmtLabel = getNoteFormatLabel(fmt, lang);
    const fmtTone = fmt === "blog" ? "green" : "violet";

    if (fmt === "blog" && tocItems.length >= 2 && safeRefs.length > 0) {
      tocItems.push({
        id: "note-refs",
        num: String(tocItems.length + 1).padStart(2, "0"),
        label: lang === "vi" ? "Nguồn tham khảo" : "References"
      });
    }

    const tocHtml =
      fmt === "blog" && (doc.sections || []).length >= 2 && tocItems.length
        ? `<nav class="article-toc" aria-label="${lang === "vi" ? "Mục lục bài viết" : "On this page"}">
            <div class="article-toc__head">
              <span class="article-toc__title">${lang === "vi" ? "Mục lục bài viết" : "On this page"}</span>
              <span class="section-count">${String(tocItems.length).padStart(2, "0")} ${lang === "vi" ? "mục" : "parts"}</span>
            </div>
            <ul class="article-toc__list">
              ${tocItems
                .map(
                  (item) =>
                    `<li><a href="#${item.id}"><span class="article-toc__num">${escapeHTML(item.num)}</span><span>${escapeHTML(item.label)}</span></a></li>`
                )
                .join("")}
            </ul>
          </nav>`
        : "";

    const backPage = Math.floor(idx / NOTES_PER_PAGE) + 1;
    const backHref = backPage > 1 ? `notes.html?page=${backPage}` : "notes.html";
    const dateText = formatNoteDate(note.publishedAt, lang);
    const readTimeText = formatReadTime(doc, lang);

    return `
      <div class="article-toolbar">
        <a class="btn-ghost" href="${backHref}">← ${lang === "vi" ? "Quay lại danh mục" : "Back to archive"}</a>
        <span class="meta-pill meta-pill--${fmtTone}">${escapeHTML(fmtLabel.toUpperCase())} · #${escapeHTML(note.number)}</span>
      </div>
      <article class="article-sheet">
        <header class="article-header">
          <p class="overline">${escapeHTML(pick(note.category, lang))}</p>
          <h1>${escapeHTML(doc.title)}</h1>
          <p class="article-lead">${escapeHTML(doc.summary)}</p>
          <div class="article-meta">
            <span class="article-meta-label">${escapeHTML(doc.meta)} · ${escapeHTML(config.site.name)}</span>
            <div class="article-meta-chips">
              ${
                dateText
                  ? `<span class="article-meta-chip">${calendarIcon}<time datetime="${escapeHTML(note.publishedAt)}">${lang === "vi" ? "Đăng ngày " : "Published "}${escapeHTML(dateText)}</time></span>`
                  : ""
              }
              <span class="article-meta-chip">${clockIcon}<span>${escapeHTML(readTimeText)}</span></span>
            </div>
          </div>
        </header>
        <div class="article-body">
          ${tocHtml}
          ${leadParagraphsHtml}
          ${sectionsHtml}
          ${relatedHtml}
          ${refsHtml}
        </div>
        <nav class="article-neighbors" aria-label="Note navigation">
          ${
            prev
              ? `<a class="neighbor-card" href="note.html?id=${encodeURIComponent(prev.id)}"><small>← ${lang === "vi" ? "Bài trước" : "Previous"}</small><strong>${escapeHTML((prev[lang] || prev.en).title)}</strong></a>`
              : `<div></div>`
          }
          ${
            next
              ? `<a class="neighbor-card neighbor-card--next" href="note.html?id=${encodeURIComponent(next.id)}"><small>${lang === "vi" ? "Bài tiếp theo" : "Next"} →</small><strong>${escapeHTML((next[lang] || next.en).title)}</strong></a>`
              : `<div></div>`
          }
        </nav>
      </article>
      <div data-site-footer></div>`;
  }

  function buildHeaderHTML() {
    const lang = getLang();
    const activePage = document.body.dataset.page || "about";
    const activeMap = { dossier: "works", note: "notes" };
    const effectiveKey = activeMap[activePage] || activePage;

    const links = (config.navigation || [])
      .map((item) => {
        const current = item.key === effectiveKey ? ' aria-current="page"' : "";
        return `<a href="${escapeHTML(item.href)}" data-nav-key="${escapeHTML(item.key)}"${current}>${escapeHTML(pick(item.label, lang))}</a>`;
      })
      .join("");

    const searchLabel = lang === "vi" ? "Tìm dự án & ghi chép…" : "Search works & notes…";
    const homeLabel = lang === "vi" ? `${config.site.shortName} — Trang chủ` : `${config.site.shortName} — Home`;

    return `
      <header class="site-header" id="siteHeader">
        <div class="header-inner">
          <a class="brand" href="index.html" aria-label="${escapeHTML(homeLabel)}" title="${escapeHTML(homeLabel)}">${renderBrandMarkSvg()}</a>
          <nav class="main-nav" id="main-nav" aria-label="Main navigation">${links}</nav>
          <div class="header-tools">
            <button class="search-trigger" type="button" data-open-search aria-label="${escapeHTML(searchLabel)}">
              ${searchIcon}
              <span class="search-trigger-label">${escapeHTML(searchLabel)}</span>
              <kbd>⌘K</kbd>
            </button>
            <div class="lang-toggle" role="group" aria-label="Language switch">
              <button type="button" data-set-lang="en" aria-pressed="${lang === "en"}">EN</button>
              <button type="button" data-set-lang="vi" aria-pressed="${lang === "vi"}">VI</button>
            </div>
            <button class="icon-btn theme-toggle" type="button" aria-label="Toggle color theme"></button>
            <button class="icon-btn menu-toggle" type="button" aria-label="Open menu" aria-controls="main-nav" aria-expanded="false">
              <span class="menu-icon"><span></span></span>
            </button>
          </div>
        </div>
      </header>`;
  }

  function updateHeaderActiveState(pageKey) {
    const activeMap = { dossier: "works", note: "notes" };
    const effectiveKey = activeMap[pageKey] || pageKey || "about";
    document.querySelectorAll(".main-nav a").forEach((a) => {
      if (a.dataset.navKey === effectiveKey) {
        a.setAttribute("aria-current", "page");
      } else {
        a.removeAttribute("aria-current");
      }
    });
  }

  function syncHeaderHeight() {
    const header = document.getElementById("siteHeader");
    if (!header) return;
    root.style.setProperty("--header-height", `${header.offsetHeight}px`);
  }

  function renderHeader() {
    const mount = document.querySelector("[data-site-header]") || document.getElementById("siteHeader");
    if (!mount) return;
    mount.outerHTML = buildHeaderHTML();
    syncHeaderHeight();
    updateThemeButton();
    bindHeaderControls();
  }

  function renderFooter() {
    const mount = document.querySelector("[data-site-footer]");
    if (!mount) return;
    const lang = getLang();
    const site = config.site;
    const profiles = (config.profiles || [])
      .map(
        (p) => `
        <a href="${escapeHTML(p.href)}" target="_blank" rel="me noreferrer">
          <div>
            <span>${escapeHTML(pick(p.label, lang))}</span>
            <strong>${escapeHTML(p.value)}</strong>
          </div>
          ${arrow}
        </a>`
      )
      .join("");

    const contactLabel = lang === "vi" ? "Liên hệ" : "Contact";
    const tagline =
      lang === "vi" ? "Sản phẩm · Hệ thống · Dữ liệu" : "Product · Systems · Data";

    mount.outerHTML = `
      <footer class="site-footer">
        <div class="footer-main">
          <div class="footer-identity">
            <strong>${escapeHTML(site.name)}</strong>
            <span>${escapeHTML(pick(site.footerRole, lang))}</span>
          </div>
          <div class="footer-contact">
            <span>${escapeHTML(contactLabel)}</span>
            <a class="btn-ghost" href="mailto:${escapeHTML(site.email)}">${escapeHTML(site.email)} ${arrow}</a>
          </div>
        </div>
        <nav class="footer-links" aria-label="Professional profiles">${profiles}</nav>
        <div class="footer-bottom">
          <span>© ${escapeHTML(site.copyrightYear)} ${escapeHTML(site.name)} · ${escapeHTML(pick(site.location, lang))}</span>
          <span>${escapeHTML(tagline)}</span>
        </div>
      </footer>`;
  }

  function updateThemeButton() {
    const btn = document.querySelector(".theme-toggle");
    const dark = root.dataset.theme === "dark";
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", dark ? "#211e1a" : "#f4ebe0");
    if (!btn) return;
    btn.innerHTML = dark ? sunIcon : moonIcon;
    btn.title = dark ? "Switch to light paper theme" : "Switch to dark espresso theme";
  }

  /* ============================
     ⌘K Command Palette
     ============================ */
  let searchState = { open: false, selectedIndex: 0, flatItems: [] };

  function buildSearchItems(lang) {
    const groups = [];
    const navItems = (config.navigation || []).map((n) => ({
      title: pick(n.label, lang),
      sub: n.href,
      tag: lang === "vi" ? "Trang" : "Page",
      href: n.href,
      haystack: `${n.label.en} ${n.label.vi} ${n.href}`.toLowerCase()
    }));
    groups.push({ label: lang === "vi" ? "Điều hướng" : "Pages", items: navItems });

    const workItems = (config.works || []).map((w) => {
      const loc = w[lang] || w.en;
      const hlText = (loc.highlights || []).map((h) => `${h.title} ${h.text}`).join(" ");
      return {
        title: loc.title,
        sub: `${loc.stage} · ${loc.status}`,
        tag: w.id.toUpperCase(),
        href: `dossier.html?id=${encodeURIComponent(w.id)}`,
        haystack: `${loc.title} ${loc.storyHook || ""} ${loc.abstract} ${loc.mechanism || ""} ${hlText} ${(w.tags || []).join(" ")} ${w.domain}`.toLowerCase()
      };
    });
    groups.push({ label: lang === "vi" ? "Case Study & Dự án" : "Case Studies", items: workItems });

    const extractNoteSectionsText = (doc) =>
      (doc?.sections || [])
        .map((s) =>
          [
            s.heading || "",
            ...(s.paragraphs || []),
            ...(s.bullets || []),
            s.callout?.title || "",
            s.callout?.text || ""
          ].join(" ")
        )
        .join(" ");

    const noteItems = (config.notes || []).map((n) => {
      const loc = n[lang] || n.en;
      const fmt = getNoteFormat(n);
      const bodyText = `${(n.en?.paragraphs || []).join(" ")} ${(n.vi?.paragraphs || []).join(" ")} ${extractNoteSectionsText(n.en)} ${extractNoteSectionsText(n.vi)}`;
      return {
        title: loc.title,
        sub: pick(n.category, lang),
        tag: fmt === "blog" ? `Blog #${n.number}` : `#${n.number}`,
        href: `note.html?id=${encodeURIComponent(n.id)}`,
        haystack: `${fmt === "blog" ? "blog " : "note "}${n.en?.title || ""} ${n.vi?.title || ""} ${loc.summary} ${pick(n.category, lang)} ${bodyText}`.toLowerCase()
      };
    });
    groups.push({ label: lang === "vi" ? "Blog & Ghi chép" : "Blog & Field Notes", items: noteItems });

    const stackPage = config.pages.stack[lang] || config.pages.stack.en;
    const stackItems = (stackPage.categories || []).map((c) => ({
      title: c.title,
      sub: (c.items || []).slice(0, 5).join(" · "),
      tag: c.code,
      href: "stack.html",
      haystack: `${c.code} ${c.title} ${c.description} ${(c.items || []).join(" ")}`.toLowerCase()
    }));
    groups.push({ label: lang === "vi" ? "Công cụ & Năng lực" : "Stack & Tooling", items: stackItems });

    return groups;
  }

  function ensureSearchModal() {
    let modal = document.getElementById("sxModal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "sxModal";
    modal.className = "sx-backdrop";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Search portfolio");
    modal.innerHTML = `
      <div class="sx-dialog">
        <div class="sx-head">
          ${searchIcon}
          <input class="sx-input" id="sxInput" type="search" autocomplete="off" spellcheck="false" />
          <button class="sx-esc" type="button" data-close-search>esc</button>
        </div>
        <div class="sx-list" id="sxList"></div>
        <div class="sx-foot">
          <div class="sx-hints">
            <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
            <span><kbd>↵</kbd> open</span>
            <span><kbd>esc</kbd> close</span>
          </div>
          <span id="sxStats"></span>
        </div>
      </div>`;
    document.body.appendChild(modal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest("[data-close-search]")) {
        closeSearchModal();
      }
    });

    const input = modal.querySelector("#sxInput");
    input.addEventListener("input", () => {
      searchState.selectedIndex = 0;
      renderSearchList(input.value);
    });

    return modal;
  }

  function renderSearchList(query) {
    const lang = getLang();
    const listEl = document.getElementById("sxList");
    const statsEl = document.getElementById("sxStats");
    const input = document.getElementById("sxInput");
    if (!listEl) return;

    if (input) {
      input.placeholder =
        lang === "vi"
          ? "Tìm case study, bài viết, khái niệm (Product, UX, SQL, IPN)…"
          : "Search case studies, notes, concepts (Product, UX, SQL, IPN)…";
    }

    const q = String(query || "").trim().toLowerCase();
    const groups = buildSearchItems(lang);
    const flat = [];
    let html = "";

    groups.forEach((group) => {
      const matched = q ? group.items.filter((i) => i.haystack.includes(q)) : group.items;
      if (!matched.length) return;
      html += `<div class="sx-group-label">${escapeHTML(group.label)}</div>`;
      matched.forEach((item) => {
        const idx = flat.length;
        flat.push(item);
        const sel = idx === searchState.selectedIndex ? " is-selected" : "";
        html += `
          <a class="sx-item${sel}" href="${escapeHTML(item.href)}" data-sx-idx="${idx}">
            <div>
              <span class="sx-item-title">${escapeHTML(item.title)}</span>
              <span class="sx-item-sub">${escapeHTML(item.sub)}</span>
            </div>
            <span class="sx-item-tag">${escapeHTML(item.tag)}</span>
          </a>`;
      });
    });

    searchState.flatItems = flat;
    if (!flat.length) {
      html = `<div class="sx-empty">${
        lang === "vi" ? "Không tìm thấy mục phù hợp." : "No matching pages, dossiers, or notes."
      }</div>`;
    }
    listEl.innerHTML = html;

    if (statsEl) {
      statsEl.textContent =
        lang === "vi"
          ? `${config.works.length} dự án · ${config.notes.length} ghi chép · 4 nhóm công cụ`
          : `${config.works.length} works · ${config.notes.length} notes · 4 domains`;
    }
  }

  function openSearchModal() {
    const modal = ensureSearchModal();
    const input = modal.querySelector("#sxInput");
    searchState.open = true;
    searchState.selectedIndex = 0;
    input.value = "";
    renderSearchList("");
    modal.classList.add("is-open");
    requestAnimationFrame(() => input.focus());
  }

  function closeSearchModal() {
    const modal = document.getElementById("sxModal");
    if (!modal) return;
    searchState.open = false;
    modal.classList.remove("is-open");
  }

  function moveSearchSelection(delta) {
    const total = searchState.flatItems.length;
    if (!total) return;
    searchState.selectedIndex = (searchState.selectedIndex + delta + total) % total;
    const items = document.querySelectorAll("#sxList .sx-item");
    items.forEach((el, idx) => {
      const active = idx === searchState.selectedIndex;
      el.classList.toggle("is-selected", active);
      if (active) el.scrollIntoView({ block: "nearest" });
    });
  }

  function bindDynamicPageControls() {
    if (window.PORTFOLIO_DIAGRAMS) {
      window.PORTFOLIO_DIAGRAMS.bind(document, getLang);
    }

    document.querySelectorAll(".filter-pill[data-filter]").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.querySelectorAll(".filter-pill[data-filter]").forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        pill.classList.add("is-active");
        pill.setAttribute("aria-selected", "true");
        const filter = pill.dataset.filter;
        const filtered =
          filter === "all" ? config.works : config.works.filter((w) => w.category === filter);
        const mount = document.getElementById("worksMount");
        if (mount) {
          mount.innerHTML = renderWorksGroups(filtered, filter, getLang());
          if (window.PORTFOLIO_DIAGRAMS) {
            window.PORTFOLIO_DIAGRAMS.bind(mount, getLang);
          }
          initScrollReveals();
        }
      });
    });

    const notesMount = document.getElementById("notesArchiveMount");
    document.querySelectorAll(".filter-pill[data-notes-filter]").forEach((pill) => {
      pill.addEventListener("click", () => {
        const nextFilter = pill.dataset.notesFilter || "all";
        document.querySelectorAll(".filter-pill[data-notes-filter]").forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        pill.classList.add("is-active");
        pill.setAttribute("aria-selected", "true");

        const lang = getLang();
        const nextState = getNotesPageState(1, nextFilter);
        if (notesMount) {
          notesMount.innerHTML = renderNotesArchiveBody(1, lang, nextFilter);
        }
        const countEl = document.getElementById("notesSectionCount");
        if (countEl) {
          countEl.textContent = formatNotesSectionCount(nextFilter, nextState.total, lang);
        }

        const url = new URL(window.location.href);
        if (nextFilter === "all") {
          url.searchParams.delete("type");
        } else {
          url.searchParams.set("type", nextFilter);
        }
        url.searchParams.delete("page");
        try {
          history.replaceState({ pageKey: "notes" }, "", `notes.html${url.search}`);
          currentRouteSig = getRouteSignature(window.location.href);
        } catch (_) {}

        initScrollReveals();
        revealAllRemaining();
      });
    });

    if (notesMount) {
      notesMount.addEventListener("click", (e) => {
        const target = e.target instanceof Element ? e.target : null;
        const btn = target?.closest("button[data-notes-page]:not([disabled])");
        if (!btn) return;
        const nextPage = Number(btn.dataset.notesPage);
        if (!Number.isFinite(nextPage)) return;
        const fromBottom = btn.dataset.pagerPos === "bottom";

        const url = new URL(window.location.href);
        const activeFilter = url.searchParams.get("type") || "all";
        notesMount.innerHTML = renderNotesArchiveBody(nextPage, getLang(), activeFilter);

        if (nextPage > 1) {
          url.searchParams.set("page", String(nextPage));
        } else {
          url.searchParams.delete("page");
        }
        const nextRelativeUrl = `notes.html${url.search}`;
        try {
          history.replaceState({ pageKey: "notes" }, "", nextRelativeUrl);
          currentRouteSig = getRouteSignature(window.location.href);
        } catch (_) {}

        initScrollReveals();
        revealAllRemaining();

        if (fromBottom) {
          const archive = document.getElementById("notesArchive");
          if (archive) {
            const headerH = document.getElementById("siteHeader")?.offsetHeight || 68;
            const top = Math.max(0, archive.getBoundingClientRect().top + window.scrollY - headerH - 16);
            window.scrollTo({ top, behavior: "smooth" });
          }
        }
      });
    }

    document.querySelectorAll('.article-toc a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const rawHref = anchor.getAttribute("href") || "";
        const targetId = rawHref.slice(1);
        const targetEl = targetId ? document.getElementById(targetId) : null;
        if (!targetEl) return;
        e.preventDefault();
        revealAllRemaining();
        const headerH = document.getElementById("siteHeader")?.offsetHeight || 68;
        const top = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - headerH - 20);
        window.scrollTo({ top, behavior: "smooth" });
      });
    });

    document.querySelectorAll(".code-copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const code = btn.closest(".code-window")?.querySelector("code")?.textContent || "";
        try {
          await navigator.clipboard.writeText(code);
          const original = btn.textContent;
          btn.textContent = getLang() === "vi" ? "Đã chép ✓" : "Copied ✓";
          btn.classList.add("is-copied");
          setTimeout(() => {
            btn.textContent = original;
            btn.classList.remove("is-copied");
          }, 1600);
        } catch (_) {}
      });
    });
  }

  function bindHeaderControls() {
    const themeBtn = document.querySelector(".theme-toggle");
    const menuBtn = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".main-nav");

    document.querySelector("[data-open-search]")?.addEventListener("click", openSearchModal);

    themeBtn?.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("portfolio-theme", root.dataset.theme);
      } catch (_) {}
      updateThemeButton();
    });

    menuBtn?.addEventListener("click", () => {
      const open = menuBtn.getAttribute("aria-expanded") !== "true";
      menuBtn.setAttribute("aria-expanded", String(open));
      nav?.classList.toggle("is-open", open);
    });

    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.dataset.setLang;
        if (nextLang === getLang()) return;
        setLang(nextLang);
        renderHeader();
        updateHeaderActiveState(document.body.dataset.page || "about");
        mountCurrentPage();
      });
    });
  }

  /* ============================
     Smooth 7-Page Route Loader
     ============================ */
  const ROUTES = {
    "": { key: "about", containerClass: "container", slug: "/about" },
    "index.html": { key: "about", containerClass: "container", slug: "/about" },
    "practice.html": { key: "practice", containerClass: "container", slug: "/practice" },
    "works.html": { key: "works", containerClass: "container", slug: "/works" },
    "notes.html": { key: "notes", containerClass: "container", slug: "/notes" },
    "stack.html": { key: "stack", containerClass: "container", slug: "/stack" },
    "dossier.html": { key: "dossier", containerClass: "article-container", slug: "/dossier" },
    "note.html": { key: "note", containerClass: "article-container", slug: "/note" }
  };

  let navSeq = 0;
  let navTimers = [];
  let currentRouteSig = getRouteSignature(window.location.href);

  function getRouteSignature(href) {
    try {
      const u = new URL(href, window.location.href);
      const rawFile = u.pathname.split("/").pop() || "index.html";
      const file = rawFile === "" ? "index.html" : rawFile;
      return `${file}${u.search}`;
    } catch (_) {
      return "index.html";
    }
  }

  function clearNavTimers() {
    navTimers.forEach((id) => clearTimeout(id));
    navTimers = [];
  }

  function scheduleNavTimer(fn, delay) {
    const id = setTimeout(fn, delay);
    navTimers.push(id);
    return id;
  }

  function resolveInternalRoute(rawHref) {
    if (!rawHref) return null;
    const trimmed = String(rawHref).trim();
    if (!trimmed || trimmed.startsWith("#") || /^(mailto:|tel:|javascript:)/i.test(trimmed)) {
      return null;
    }
    let url;
    try {
      url = new URL(trimmed, window.location.href);
    } catch (_) {
      return null;
    }
    if (url.protocol !== window.location.protocol) return null;
    if (url.origin !== "null" && url.origin !== window.location.origin) return null;

    const currentDir = window.location.pathname.replace(/[^/]*$/, "");
    const targetDir = url.pathname.replace(/[^/]*$/, "");
    if (targetDir !== currentDir) return null;

    const rawFile = url.pathname.split("/").pop() || "index.html";
    const file = rawFile === "" ? "index.html" : rawFile;
    const route = ROUTES[file];
    if (!route) return null;

    return { url, file, route };
  }

  function getRouteDisplayMeta(urlObj, route, lang) {
    const statusLabel = lang === "vi" ? "Đang chuyển trang" : "Loading view";

    if (route.key === "dossier") {
      const id = urlObj.searchParams.get("id") || "stage-1";
      const entry = config.dossiers?.[id] || config.dossiers?.["stage-1"];
      const doc = entry ? entry[lang] || entry.en : null;
      return {
        statusLabel,
        routeChip: `dossier · ${id}`,
        title: doc?.title || "Case Study",
        subtitle: doc?.meta || ""
      };
    }

    if (route.key === "note") {
      const notes = config.notes || [];
      const id = urlObj.searchParams.get("id") || notes[0]?.id;
      const note = notes.find((n) => n.id === id) || notes[0];
      const doc = note ? note[lang] || note.en : null;
      return {
        statusLabel,
        routeChip: note ? `note · #${note.number}` : "note",
        title: doc?.title || "Field Note",
        subtitle: doc?.meta || ""
      };
    }

    const navItem = (config.navigation || []).find((n) => n.key === route.key);
    const pageGroup = config.pages?.[route.key];
    const pageCfg = pageGroup ? pageGroup[lang] || pageGroup.en : null;

    return {
      statusLabel,
      routeChip: route.slug,
      title: pick(navItem?.label, lang) || config.site.name,
      subtitle:
        route.key === "about"
          ? pick(config.site.role, lang)
          : pageCfg?.title || pageCfg?.description || ""
    };
  }

  function ensurePageLoader() {
    let routeProgress = document.getElementById("routeProgress");
    if (!routeProgress) {
      routeProgress = document.createElement("div");
      routeProgress.id = "routeProgress";
      routeProgress.className = "route-progress";
      routeProgress.setAttribute("aria-hidden", "true");
      document.body.prepend(routeProgress);
    }

    let loader = document.getElementById("pageLoader");
    if (!loader) {
      loader = document.createElement("div");
      loader.id = "pageLoader";
      loader.className = "page-loader";
      loader.setAttribute("role", "status");
      loader.setAttribute("aria-live", "polite");
      loader.setAttribute("aria-hidden", "true");
      loader.innerHTML = `
        <div class="page-loader__card">
          <div class="page-loader__top">
            <span class="page-loader__status">
              <span class="page-loader__dot" aria-hidden="true"></span>
              <span class="page-loader__status-text"></span>
            </span>
            <span class="page-loader__route"></span>
          </div>
          <div class="page-loader__title"></div>
          <div class="page-loader__sub"></div>
          <div class="page-loader__bar" aria-hidden="true">
            <div class="page-loader__fill"></div>
          </div>
          <div class="page-loader__foot">
            <div class="page-loader__pips" aria-hidden="true">
              <span></span><span></span><span></span>
            </div>
            <span class="page-loader__sig"></span>
          </div>
        </div>`;
      document.body.appendChild(loader);
    }

    return { routeProgress, loader };
  }

  let revealObserver = null;

  function revealAllRemaining() {
    document.querySelectorAll(".reveal-pending:not(.is-revealed)").forEach((el) => {
      el.classList.add("is-revealed");
      revealObserver?.unobserve(el);
    });
  }

  function collectRevealTargets() {
    const content = document.querySelector("[data-page-content]");
    if (!content) return [];
    const pageKey = document.body.dataset.page || "about";
    const items = [];

    const pushGroup = (nodes, stepDelay) => {
      Array.from(nodes || []).forEach((el, idx) => {
        if (!el || el.classList.contains("is-revealed")) return;
        const delay = stepDelay > 0 ? Math.min(idx * stepDelay, 180) : 0;
        items.push({ el, delay });
      });
    };

    if (pageKey === "about") {
      Array.from(content.children).forEach((child) => {
        if (child.classList.contains("paper-sheet")) {
          const grid = child.querySelector(".now-grid");
          const expList = child.querySelector(".exp-timeline");
          const eduGrid = child.querySelector(".edu-grid");
          if (grid) {
            pushGroup([child.querySelector(".section-head")], 0);
            pushGroup(grid.querySelectorAll(".now-tile"), 55);
          } else if (expList) {
            pushGroup([child.querySelector(".section-head")], 0);
            pushGroup(expList.querySelectorAll(".exp-item"), 65);
          } else if (eduGrid) {
            pushGroup([child.querySelector(".section-head")], 0);
            pushGroup(eduGrid.querySelectorAll(".edu-card"), 60);
            pushGroup(child.querySelectorAll(".cred-card"), 45);
          } else {
            pushGroup([child], 0);
          }
        } else if (child.classList.contains("about-split")) {
          pushGroup(child.querySelectorAll(":scope > .paper-sheet"), 70);
        } else if (child.classList.contains("site-footer")) {
          pushGroup([child], 0);
        }
      });
    } else if (pageKey === "practice") {
      Array.from(content.children).forEach((child) => {
        if (child.classList.contains("paper-sheet")) {
          const dirGrid = child.querySelector(".directions-grid");
          const worksStack = child.querySelector(".works-stack");
          if (dirGrid) {
            pushGroup([child.querySelector(".section-head")], 0);
            pushGroup(dirGrid.querySelectorAll(".direction-card"), 60);
          } else if (worksStack) {
            pushGroup([child.querySelector(".section-head")], 0);
            pushGroup(worksStack.querySelectorAll(".work-card"), 0);
          } else {
            pushGroup([child], 0);
          }
        } else if (child.classList.contains("site-footer")) {
          pushGroup([child], 0);
        }
      });
    } else if (pageKey === "works") {
      pushGroup(content.querySelectorAll("#worksMount .work-card"), 0);
      pushGroup(content.querySelectorAll(":scope > .site-footer"), 0);
    } else if (pageKey === "notes") {
      const sheet = content.querySelector(".paper-sheet");
      if (sheet) {
        pushGroup([sheet.querySelector(".section-head")], 0);
        pushGroup(sheet.querySelectorAll(".note-card"), 60);
      }
      pushGroup(content.querySelectorAll(":scope > .site-footer"), 0);
    } else if (pageKey === "stack") {
      const sheet = content.querySelector(".paper-sheet");
      if (sheet) {
        pushGroup([sheet.querySelector(".section-head")], 0);
        pushGroup(sheet.querySelectorAll(".stack-card"), 55);
      }
      pushGroup(content.querySelectorAll(":scope > .site-footer"), 0);
    } else if (pageKey === "dossier" || pageKey === "note") {
      const sheet = content.querySelector(".article-sheet");
      if (sheet) {
        pushGroup(sheet.querySelectorAll(":scope > .diagram-stage"), 0);
        pushGroup(
          sheet.querySelectorAll(
            ".article-body > h2, .article-body > p, .article-body > .callout, .article-body > ul, .article-body > .code-window"
          ),
          0
        );
        pushGroup(sheet.querySelectorAll(":scope > .article-neighbors"), 0);
      }
      pushGroup(content.querySelectorAll(":scope > .site-footer"), 0);
    }

    return items;
  }

  function initScrollReveals() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    if (typeof IntersectionObserver === "undefined") return;

    const candidates = collectRevealTargets();
    if (!candidates.length) return;

    const foldY = window.innerHeight - 40;
    const pending = [];

    candidates.forEach(({ el, delay }) => {
      if (el.getBoundingClientRect().top < foldY) return;
      el.style.setProperty("--reveal-delay", `${delay}ms`);
      el.classList.add("reveal-pending");
      pending.push(el);
    });

    if (!pending.length) return;

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 28) {
      pending.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          revealObserver?.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -60px 0px" }
    );

    pending.forEach((el) => revealObserver.observe(el));
  }

  function resetScrollChrome() {
    const scrollProgress = document.querySelector(".scroll-progress");
    if (scrollProgress) scrollProgress.style.transform = "scaleX(0)";
    const header = document.getElementById("siteHeader");
    if (header?.classList.contains("is-scrolled")) {
      header.classList.remove("is-scrolled");
    }
    document.querySelector(".back-top")?.classList.remove("is-shown");
  }

  function navigateToPage(rawHref, options) {
    const push = options?.push !== false;
    const resolved = resolveInternalRoute(rawHref);
    if (!resolved) {
      if (rawHref && push) window.location.href = rawHref;
      return;
    }

    const { url, file, route } = resolved;
    const targetSig = `${file}${url.search}`;
    const nav = document.querySelector(".main-nav");
    const menuBtn = document.querySelector(".menu-toggle");

    nav?.classList.remove("is-open");
    menuBtn?.setAttribute("aria-expanded", "false");
    closeSearchModal();

    if (targetSig === currentRouteSig) {
      if (url.hash) {
        const hashTarget = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (hashTarget) {
          hashTarget.scrollIntoView({ behavior: "smooth" });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const seq = ++navSeq;
    clearNavTimers();

    const lang = getLang();
    const meta = getRouteDisplayMeta(url, route, lang);
    const { routeProgress, loader } = ensurePageLoader();
    const mainContent = document.getElementById("main-content");
    const statusTextEl = loader.querySelector(".page-loader__status-text");
    const routeChipEl = loader.querySelector(".page-loader__route");
    const titleEl = loader.querySelector(".page-loader__title");
    const subEl = loader.querySelector(".page-loader__sub");
    const sigEl = loader.querySelector(".page-loader__sig");

    if (statusTextEl) statusTextEl.textContent = meta.statusLabel;
    if (routeChipEl) routeChipEl.textContent = meta.routeChip;
    if (titleEl) titleEl.textContent = meta.title;
    if (subEl) subEl.textContent = meta.subtitle;
    if (sigEl) {
      sigEl.textContent =
        lang === "vi" ? "Sản phẩm · Hệ thống · Dữ liệu" : "Product · Systems · Data";
    }

    updateHeaderActiveState(route.key);
    syncHeaderHeight();

    routeProgress.classList.remove("is-animating");
    loader.classList.remove("is-animating");
    if (mainContent) mainContent.classList.remove("is-switching");
    void loader.offsetWidth;

    routeProgress.classList.add("is-animating");
    loader.classList.add("is-animating");
    loader.setAttribute("aria-hidden", "false");
    if (mainContent) {
      mainContent.classList.add("is-switching");
      mainContent.setAttribute("aria-busy", "true");
    }

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const swapDelay = reduced ? 110 : 950;
    const cleanupDelay = reduced ? 280 : 2040;

    // Failsafe guarantees overlay and busy flag always recover
    scheduleNavTimer(() => {
      if (seq !== navSeq) return;
      routeProgress.classList.remove("is-animating");
      loader.classList.remove("is-animating");
      loader.setAttribute("aria-hidden", "true");
      if (mainContent) {
        mainContent.classList.remove("is-switching");
        mainContent.setAttribute("aria-busy", "false");
      }
    }, 3200);

    scheduleNavTimer(() => {
      if (seq !== navSeq) return;
      const nextRelativeUrl = file + url.search + url.hash;
      try {
        if (push) {
          history.pushState({ pageKey: route.key }, "", nextRelativeUrl);
        }
      } catch (_) {
        try {
          sessionStorage.setItem("portfolio-transition", "1");
        } catch (__) {}
        window.location.href = url.href;
        return;
      }

      currentRouteSig = targetSig;
      document.body.dataset.page = route.key;
      const contentMount = document.querySelector("[data-page-content]");
      if (contentMount) {
        contentMount.className = route.containerClass;
      }

      if (!url.hash) {
        window.scrollTo(0, 0);
      }
      mountCurrentPage();

      if (url.hash) {
        const hashTarget = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (hashTarget) {
          hashTarget.scrollIntoView();
          revealAllRemaining();
        } else {
          window.scrollTo(0, 0);
        }
      }

      resetScrollChrome();
    }, swapDelay);

    scheduleNavTimer(() => {
      if (seq !== navSeq) return;
      routeProgress.classList.remove("is-animating");
      loader.classList.remove("is-animating");
      loader.setAttribute("aria-hidden", "true");
      if (mainContent) {
        mainContent.classList.remove("is-switching");
        mainContent.setAttribute("aria-busy", "false");
      }
    }, cleanupDelay);
  }

  function mountCurrentPage() {
    const mount = document.querySelector("[data-page-content]");
    if (!mount) return;
    const pageKey = document.body.dataset.page || "about";
    const renderers = {
      about: renderAbout,
      practice: renderPractice,
      works: renderWorks,
      notes: renderNotes,
      stack: renderStack,
      dossier: renderDossier,
      note: renderNote
    };
    const fn = renderers[pageKey] || renderAbout;
    mount.innerHTML = fn();
    renderFooter();
    bindDynamicPageControls();
    initScrollReveals();
  }

  function setupChromeExtras() {
    const progress = document.createElement("div");
    progress.className = "scroll-progress";
    document.body.prepend(progress);

    const backTop = document.createElement("button");
    backTop.className = "back-top";
    backTop.type = "button";
    backTop.setAttribute("aria-label", "Back to top");
    backTop.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>';
    document.body.appendChild(backTop);
    backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    let scrollTick = false;
    window.addEventListener(
      "scroll",
      () => {
        if (!scrollTick) {
          requestAnimationFrame(() => {
            const y = window.scrollY;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            progress.style.transform = `scaleX(${max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0})`;
            document.getElementById("siteHeader")?.classList.toggle("is-scrolled", y > 14);
            backTop.classList.toggle("is-shown", y > 320);
            if (window.innerHeight + y >= document.documentElement.scrollHeight - 28) {
              revealAllRemaining();
            }
            scrollTick = false;
          });
          scrollTick = true;
        }
      },
      { passive: true }
    );

    let resizeTick = false;
    const scheduleHeaderSync = () => {
      if (!resizeTick) {
        requestAnimationFrame(() => {
          syncHeaderHeight();
          resizeTick = false;
        });
        resizeTick = true;
      }
    };
    window.addEventListener("resize", scheduleHeaderSync, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", scheduleHeaderSync, { passive: true });
    }
    window.addEventListener("load", syncHeaderHeight, { passive: true });
    window.addEventListener("orientationchange", syncHeaderHeight, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncHeaderHeight).catch(() => {});
    }
  }

  function bindGlobalNavigation() {
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (searchState.open) closeSearchModal();
        else openSearchModal();
        return;
      }

      if (searchState.open) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeSearchModal();
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          moveSearchSelection(1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          moveSearchSelection(-1);
        } else if (e.key === "Enter") {
          const item = searchState.flatItems[searchState.selectedIndex];
          if (item?.href) {
            e.preventDefault();
            closeSearchModal();
            navigateToPage(item.href, { push: true });
          }
        }
        return;
      }

      const nav = document.querySelector(".main-nav");
      const menuBtn = document.querySelector(".menu-toggle");
      if (e.key === "Escape" && nav?.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        menuBtn?.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("click", (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      const nav = document.querySelector(".main-nav");
      const menuBtn = document.querySelector(".menu-toggle");
      if (nav?.classList.contains("is-open") && !target.closest(".site-header")) {
        nav.classList.remove("is-open");
        menuBtn?.setAttribute("aria-expanded", "false");
      }

      const anchor = target.closest("a[href]");
      if (anchor) {
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          anchor.hasAttribute("download") ||
          (anchor.target && anchor.target !== "_self")
        ) {
          return;
        }
        const rawHref = anchor.getAttribute("href");
        const resolved = resolveInternalRoute(rawHref);
        if (resolved) {
          e.preventDefault();
          navigateToPage(rawHref, { push: true });
        }
      }
    });

    window.addEventListener("popstate", () => {
      navigateToPage(window.location.href, { push: false });
    });
  }

  function runBootSplash() {
    const lang = getLang();
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const eyebrowText =
      lang === "vi"
        ? `HỒ SƠ NĂNG LỰC · ${config.site.copyrightYear}`
        : `PORTFOLIO · ${config.site.copyrightYear}`;
    const roleText =
      pick(config.site.role, lang) ||
      (lang === "vi"
        ? "Product Owner · Sản Phẩm Số & Hệ Thống FinTech"
        : "Product Owner · Digital Products & FinTech Systems");
    const pillars =
      lang === "vi"
        ? ["Sản phẩm", "Hệ thống", "Dữ liệu"]
        : ["Product", "Systems", "Data"];
    const skipLabel = lang === "vi" ? "Vào trang →" : "Enter →";

    const splash = document.createElement("div");
    splash.id = "bootSplash";
    splash.className = "boot-splash";
    splash.setAttribute("role", "dialog");
    splash.setAttribute("aria-modal", "true");
    splash.setAttribute(
      "aria-label",
      lang === "vi" ? "Chào mừng đến với hồ sơ Phan Phuc Dat" : "Welcome to Phan Phuc Dat portfolio"
    );
    splash.innerHTML = `
      <div class="boot-splash__inner">
        <span class="boot-splash__eyebrow">${escapeHTML(eyebrowText)}</span>
        <div class="boot-splash__avatar-wrap">
          <img class="boot-splash__avatar" src="${escapeHTML(config.site.profileImage)}" width="76" height="76" alt="${escapeHTML(config.site.name)}">
        </div>
        <div class="boot-splash__logo" role="img" aria-label="${escapeHTML(config.site.name)}">${renderBrandMarkSvg("brand-mark--splash", "-2 6 55 31")}</div>
        <div class="boot-splash__role">${escapeHTML(roleText)}</div>
        <div class="boot-splash__pillars">
          ${pillars
            .map(
              (p) => `
            <span class="boot-splash__pillar">
              <span class="boot-splash__pillar-dot" aria-hidden="true"></span>
              <span>${escapeHTML(p)}</span>
            </span>`
            )
            .join("")}
        </div>
        <div class="boot-splash__track" aria-hidden="true">
          <div class="boot-splash__fill" id="bootFill"></div>
        </div>
        <button type="button" class="boot-splash__skip">${escapeHTML(skipLabel)}</button>
      </div>`;

    document.body.classList.add("is-boot-locked");
    document.body.appendChild(splash);

    const fillEl = splash.querySelector("#bootFill");
    const skipBtn = splash.querySelector(".boot-splash__skip");

    const activeDuration = reduced ? 220 : 2550;
    const exitDelay = reduced ? 220 : 450;
    const startTs = performance.now();
    let rafId = 0;
    let failsafeId = 0;
    let done = false;

    const syncUI = (progress) => {
      const clamped = Math.max(0, Math.min(1, progress));
      if (fillEl) fillEl.style.transform = `scaleX(${clamped})`;
    };

    const onKeyDown = (e) => {
      if (done) return;
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        finish(true);
      }
    };

    const finish = (immediate) => {
      if (done) return;
      done = true;
      cancelAnimationFrame(rafId);
      clearTimeout(failsafeId);
      document.removeEventListener("keydown", onKeyDown, true);
      syncUI(1);
      splash.classList.add("is-exiting");
      document.body.classList.remove("is-boot-locked");
      setTimeout(() => {
        splash.remove();
      }, immediate ? 260 : exitDelay);
    };

    skipBtn?.addEventListener("click", () => finish(true));
    document.addEventListener("keydown", onKeyDown, true);
    failsafeId = setTimeout(() => finish(false), reduced ? 700 : 3800);

    const tick = (now) => {
      if (done) return;
      const elapsed = now - startTs;
      const raw = Math.min(elapsed / activeDuration, 1);
      const eased = 1 - Math.pow(1 - raw, 2.2);
      syncUI(eased);
      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        finish(false);
      }
    };

    syncUI(0);
    rafId = requestAnimationFrame(tick);
  }

  function init() {
    let wasInternalTransition = false;
    try {
      try {
        if (sessionStorage.getItem("portfolio-transition") === "1") {
          wasInternalTransition = true;
          sessionStorage.removeItem("portfolio-transition");
        }
      } catch (_) {}
      root.lang = getLang();
      if (!wasInternalTransition) {
        runBootSplash();
      }
      renderHeader();
      syncHeaderHeight();
      ensurePageLoader();
      mountCurrentPage();
      setupChromeExtras();
      bindGlobalNavigation();
    } finally {
      requestAnimationFrame(() => {
        root.classList.remove("is-booting");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
