(() => {
  const DATA = window.ALBORAQ_DATA;
  if (!DATA) return;

  const ROOT = document.body.dataset.root || "./";
  const url = (p) => ROOT + String(p).replace(/^\/+/, "");

  let lang = localStorage.getItem("alboraq_lang") || "ar";
  if (lang !== "ar" && lang !== "en") lang = "ar";

  const t = (key) => (DATA.i18n[lang] && DATA.i18n[lang][key]) || key;

  function fireConversion(type, label) {
    if (typeof window.gtag === "function") {
      const sendTo = type === "whatsapp"
        ? "AW-17664878061/0E3xCPjMtZIdEO3LoudB"
        : "AW-17664878061/vrHvCP3LtZIdEO3LoudB";
      window.gtag("event", "conversion", { send_to: sendTo, event_label: label });
    }
    if (typeof window.fbq === "function") {
      window.fbq("track", "Contact", { content_name: label, method: type });
    }
  }

  function buildWhatsAppUrl({ name, model, color, variant, gov }) {
    const lines = lang === "ar"
      ? [
          "مرحباً شركة البراق للاتصالات، أود الاستفسار عن السعر والتوفر:",
          `- الجهاز: ${name}${model ? " (" + model + ")" : ""}`,
          color ? `- اللون: ${color}` : null,
          variant ? `- السعة / المقاس: ${variant}` : null,
          gov ? `- المحافظة: ${gov}` : null,
          "(ملاحظة: هذه رسالة تجريبية من النسخة التفاعلية المقترحة لموقع البراق للاتصالات)"
        ]
      : [
          "Hello Al Boraq Telecom, I would like to inquire about price and availability:",
          `- Device: ${name}${model ? " (" + model + ")" : ""}`,
          color ? `- Color: ${color}` : null,
          variant ? `- Variant: ${variant}` : null,
          gov ? `- Governorate: ${gov}` : null,
          "(Note: Demo inquiry sent from the interactive redesign preview for Al Boraq Telecom)"
        ];
    const msg = lines.filter(Boolean).join("\n");
    return `https://wa.me/${DATA.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  }

  function openWhatsApp(payload) {
    fireConversion("whatsapp", payload.model || payload.name);
    window.open(buildWhatsAppUrl(payload), "_blank", "noopener");
  }

  function renderProductCard(p) {
    const name = lang === "ar" ? p.nameAr : p.nameEn;
    const tag = lang === "ar" ? p.tagAr : p.tagEn;
    const summary = lang === "ar" ? p.summaryAr : p.summaryEn;
    return `
      <article class="product-card">
        <a href="${url(`products/${p.slug}/`)}" class="p-stage">
          ${tag ? `<span class="p-tag">${tag}</span>` : ""}
          <img src="${url(p.gallery[0])}" alt="${name}" loading="lazy" width="220" height="168">
        </a>
        <div class="p-swatches" aria-hidden="true">
          ${p.colors.slice(0, 4).map((c) => `<span class="p-swatch-dot" style="background:${c.hex}" title="${lang === "ar" ? c.ar : c.en}"></span>`).join("")}
        </div>
        <div class="p-code" dir="ltr">${p.model}</div>
        <h3 class="p-name"><a href="${url(`products/${p.slug}/`)}">${name}</a></h3>
        <p class="p-specs">${summary}</p>
        <div class="p-actions">
          <a href="${url(`products/${p.slug}/`)}" class="btn-card-detail">${t("card.details")}</a>
          <button type="button" class="btn-card-wa" data-quick-wa="${p.slug}">${t("card.askWa")}</button>
        </div>
      </article>
    `;
  }

  function applyStaticI18n() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    const langBtn = document.getElementById("langToggle");
    if (langBtn) langBtn.textContent = lang === "ar" ? "English" : "العربية";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (DATA.i18n[lang][k]) el.textContent = DATA.i18n[lang][k];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const k = el.getAttribute("data-i18n-placeholder");
      if (DATA.i18n[lang][k]) el.setAttribute("placeholder", DATA.i18n[lang][k]);
    });
  }

  /* ================= HOME PAGE ================= */
  let activeSlide = 0;
  let activePickTab = "highlights";
  function initHome() {
    const heroTitle = document.getElementById("heroTitle");
    if (!heroTitle) return;

    const heroSection = document.getElementById("heroSection");
    const heroLearnLink = document.getElementById("heroLearnLink");
    const waHero = document.getElementById("heroWaCta");

    const renderSlide = (idx) => {
      activeSlide = (idx + DATA.heroSlides.length) % DATA.heroSlides.length;
      const s = DATA.heroSlides[activeSlide];
      const copy = s[lang];
      const isLight = s.theme === "light";
      if (heroSection) heroSection.classList.toggle("is-light", isLight);
      if (waHero) {
        waHero.className = isLight ? "btn-solid" : "btn-white";
      }
      if (heroLearnLink && s.slug) {
        heroLearnLink.href = url(`products/${s.slug}/`);
      }
      document.getElementById("heroLabel").textContent = copy.label;
      heroTitle.textContent = copy.title;
      document.getElementById("heroSub").textContent = copy.sub;
      const img = document.getElementById("heroImage");
      img.style.opacity = "0.2";
      img.style.transform = "scale(0.97)";
      setTimeout(() => {
        img.src = url(s.img);
        img.alt = copy.title;
        img.style.opacity = "1";
        img.style.transform = "scale(1)";
      }, 120);
      document.querySelectorAll(".hero-prog-btn").forEach((b, i) => {
        b.classList.toggle("active", i === activeSlide);
        b.setAttribute("aria-selected", String(i === activeSlide));
      });
    };

    const renderPicks = () => {
      const tabWrap = document.getElementById("homePickTabs");
      const grid = document.getElementById("homeBentoGrid");
      if (!tabWrap || !grid) return;

      const tabs = [
        { id: "highlights", label: t("home.picksAll") },
        ...DATA.categories.map((c) => ({ id: c.id, label: lang === "ar" ? c.nameAr : c.nameEn }))
      ];
      tabWrap.innerHTML = tabs.map((tb) => `
        <button type="button" class="samsung-tab ${tb.id === activePickTab ? "active" : ""}" data-pick-tab="${tb.id}">${tb.label}</button>
      `).join("");
      tabWrap.querySelectorAll("[data-pick-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activePickTab = btn.dataset.pickTab;
          renderPicks();
        });
      });

      const list = activePickTab === "highlights"
        ? DATA.products.filter((p) => p.featured).slice(0, 5)
        : DATA.products.filter((p) => p.cat === activePickTab);

      grid.className = `bento-showcase count-${Math.min(list.length, 5)}`;

      grid.innerHTML = list.map((p, i) => {
        const name = lang === "ar" ? p.nameAr : p.nameEn;
        const tag = lang === "ar" ? p.tagAr : p.tagEn;
        const isBig = list.length >= 5 && i === 0;
        return `
          <article class="bento-card ${isBig ? "featured" : ""}">
            ${tag ? `<span class="bento-badge">${tag}</span>` : ""}
            <a href="${url(`products/${p.slug}/`)}" class="bento-img-wrap">
              <img src="${url(p.gallery[0])}" alt="${name}" loading="lazy" width="${isBig ? 320 : 200}" height="${isBig ? 300 : 175}">
            </a>
            <h3 class="bento-title"><a href="${url(`products/${p.slug}/`)}">${name}</a></h3>
            <p class="bento-meta">${isBig || list.length <= 3 ? (lang === "ar" ? p.summaryAr : p.summaryEn) : p.model}</p>
            <div class="bento-actions">
              <a href="${url(`products/${p.slug}/`)}" class="btn-solid btn-sm">${t("card.details")}</a>
              <button type="button" class="btn-wa-primary btn-sm" data-quick-wa="${p.slug}">${t("card.askWa")}</button>
            </div>
          </article>
        `;
      }).join("");
    };

    const renderCategories = () => {
      const el = document.getElementById("homeCategories");
      if (!el) return;
      el.innerHTML = DATA.categories.map((c) => `
        <a href="${url(`products/?category=${c.id}`)}" class="cat-banner-card">
          <img src="${url(c.banner)}" alt="${lang === "ar" ? c.nameAr : c.nameEn}" loading="lazy" width="480" height="360">
          <div class="cat-banner-overlay"></div>
          <div class="cat-banner-content">
            <span dir="ltr">${lang === "ar" ? c.kickerAr : c.kickerEn}</span>
            <h3>${lang === "ar" ? c.nameAr : c.nameEn}</h3>
            <span class="cat-banner-pill">${t("home.catExplore")}</span>
          </div>
        </a>
      `).join("");
    };

    document.querySelectorAll(".hero-prog-btn").forEach((b) => {
      b.addEventListener("click", () => renderSlide(Number(b.dataset.slide)));
    });
    const prevBtn = document.getElementById("heroPrev");
    const nextBtn = document.getElementById("heroNext");
    if (prevBtn) prevBtn.addEventListener("click", () => renderSlide(activeSlide - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => renderSlide(activeSlide + 1));

    if (waHero) {
      waHero.addEventListener("click", () => {
        openWhatsApp({ name: DATA.heroSlides[activeSlide][lang].title });
      });
    }

    window._rerenderPage = () => {
      renderSlide(activeSlide);
      renderPicks();
      renderCategories();
    };
    window._rerenderPage();
  }

  /* ================= CATALOG PAGE (/products/) ================= */
  function initCatalog() {
    const grid = document.getElementById("catalogGrid");
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    let activeCat = params.get("category") || "all";
    let searchQ = params.get("q") || "";
    let sortBy = "featured";

    const searchInput = document.getElementById("catalogSearch");
    const sortSelect = document.getElementById("catalogSort");
    const countEl = document.getElementById("catalogCount");
    const emptyEl = document.getElementById("catalogEmpty");

    if (searchInput && searchQ) searchInput.value = searchQ;

    const renderPills = () => {
      const wrap = document.getElementById("catalogFilters");
      const items = [
        { id: "all", label: t("catalog.all") },
        ...DATA.categories.map((c) => ({ id: c.id, label: lang === "ar" ? c.nameAr : c.nameEn }))
      ];
      wrap.innerHTML = items.map((it) => `
        <button type="button" class="filter-pill ${it.id === activeCat ? "active" : ""}" data-cat="${it.id}">${it.label}</button>
      `).join("");
      wrap.querySelectorAll(".filter-pill").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCat = btn.dataset.cat;
          render();
        });
      });
    };

    const render = () => {
      renderPills();
      const q = searchQ.trim().toLowerCase();
      let list = DATA.products.filter((p) => {
        if (activeCat !== "all" && p.cat !== activeCat) return false;
        if (!q) return true;
        return `${p.nameAr} ${p.nameEn} ${p.model} ${p.summaryAr} ${p.summaryEn}`.toLowerCase().includes(q);
      });

      if (sortBy === "newest") list = [...list].sort((a, b) => b.releaseRank - a.releaseRank);
      else if (sortBy === "name") list = [...list].sort((a, b) => a.nameEn.localeCompare(b.nameEn));
      else if (sortBy === "category") list = [...list].sort((a, b) => a.cat.localeCompare(b.cat));
      else list = [...list].sort((a, b) => a.order - b.order);

      countEl.textContent = lang === "ar"
        ? `عرض ${list.length} من أصل ${DATA.products.length} منتجاً`
        : `Showing ${list.length} of ${DATA.products.length} products`;

      if (!list.length) {
        grid.innerHTML = "";
        emptyEl.hidden = false;
        return;
      }
      emptyEl.hidden = true;
      grid.innerHTML = list.map(renderProductCard).join("");
    };

    searchInput.addEventListener("input", (e) => {
      searchQ = e.target.value;
      render();
    });
    sortSelect.addEventListener("change", (e) => {
      sortBy = e.target.value;
      render();
    });
    document.getElementById("catalogResetBtn").addEventListener("click", () => {
      activeCat = "all";
      searchQ = "";
      searchInput.value = "";
      sortBy = "featured";
      sortSelect.value = "featured";
      render();
    });

    window._rerenderPage = render;
    render();
  }

  /* ================= PRODUCT DETAIL PAGE (/products/[slug]/) ================= */
  function initProductDetail() {
    const root = document.getElementById("pdpRoot");
    if (!root) return;

    const slug = root.dataset.slug;
    const product = DATA.products.find((p) => p.slug === slug);
    if (!product) return;

    let imgIdx = 0;
    let colorIdx = 0;
    let variantIdx = 0;

    const render = () => {
      const name = lang === "ar" ? product.nameAr : product.nameEn;
      const desc = lang === "ar" ? product.descAr : product.descEn;
      const catObj = DATA.categories.find((c) => c.id === product.cat);
      const catName = catObj ? (lang === "ar" ? catObj.nameAr : catObj.nameEn) : "";

      const bcProduct = document.getElementById("pdpBreadcrumbName");
      const bcCat = document.getElementById("pdpBreadcrumbCat");
      if (bcProduct) bcProduct.textContent = name;
      if (bcCat) {
        bcCat.textContent = catName;
        bcCat.href = url(`products/?category=${product.cat}`);
      }

      document.title = lang === "ar"
        ? `${name} (${product.model}) | البراق للاتصالات`
        : `${name} (${product.model}) | Al Boraq Telecom`;

      const activeColorName = lang === "ar" ? product.colors[colorIdx].ar : product.colors[colorIdx].en;
      const activeVariant = product.variants[variantIdx];

      root.innerHTML = `
        <div class="pdp-grid">
          <div class="pdp-gallery">
            <div class="pdp-main-stage">
              <img id="pdpMainImg" src="${url(product.gallery[imgIdx])}" alt="${name}" width="360" height="340">
              <span class="pdp-slide-count" dir="ltr">${imgIdx + 1} / ${product.gallery.length}</span>
            </div>
            <div class="pdp-thumbs">
              ${product.gallery.map((src, i) => `
                <button type="button" class="pdp-thumb ${i === imgIdx ? "active" : ""}" data-thumb="${i}" aria-label="${name} view ${i + 1}">
                  <img src="${url(src)}" alt="${name}" width="80" height="70">
                </button>
              `).join("")}
            </div>
          </div>

          <div class="pdp-info">
            <div class="pdp-warranty-badge">${t("pdp.warrantyBadge")}</div>
            <div class="pdp-model-code" dir="ltr">${product.model}</div>
            <h1 class="pdp-title">${name}</h1>
            <p class="pdp-desc">${desc}</p>

            <div class="pdp-step">
              <div class="pdp-step-head">
                <span class="pdp-step-title">${t("pdp.step1")}</span>
                <span class="pdp-step-val">${activeColorName}</span>
              </div>
              <div class="color-ring-row">
                ${product.colors.map((c, i) => `
                  <button type="button" class="color-ring-btn ${i === colorIdx ? "active" : ""}" data-color="${i}" aria-label="${lang === "ar" ? c.ar : c.en}" title="${lang === "ar" ? c.ar : c.en}">
                    <span class="color-ring-fill" style="background:${c.hex}"></span>
                  </button>
                `).join("")}
              </div>
            </div>

            <div class="pdp-step">
              <div class="pdp-step-head">
                <span class="pdp-step-title">${t("pdp.step2")}</span>
                <span class="pdp-step-val" dir="ltr">${activeVariant}</span>
              </div>
              <div class="variant-grid">
                ${product.variants.map((v, i) => `
                  <button type="button" class="variant-box ${i === variantIdx ? "active" : ""}" data-variant="${i}" dir="ltr">${v}</button>
                `).join("")}
              </div>
            </div>

            <div class="pdp-step">
              <div class="pdp-step-head">
                <label class="pdp-step-title" for="pdpGov">${t("pdp.step3")}</label>
              </div>
              <select id="pdpGov" class="pdp-gov-select">
                <option value="${t("gov.damascus")}">${t("gov.damascus")}</option>
                <option value="${t("gov.homs")}">${t("gov.homs")}</option>
                <option value="${t("gov.hama")}">${t("gov.hama")}</option>
                <option value="${t("gov.tartous")}">${t("gov.tartous")}</option>
              </select>
            </div>

            <div class="pdp-summary-card">
              <div class="pdp-summary-line">
                <span>${t("pdp.selected")}</span>
                <span>${activeColorName} | <span dir="ltr">${activeVariant}</span></span>
              </div>
              <button type="button" class="btn-wa-primary" id="pdpWaBtn">${t("pdp.waCta")}</button>
              <p class="pdp-cta-note">${t("pdp.waNote")}</p>
            </div>
          </div>
        </div>

        <div class="specs-table-wrap">
          <h2 class="specs-table-head">${t("pdp.specsTitle")}</h2>
          <table class="specs-table">
            <tbody>
              ${product.specs.map((row) => `
                <tr>
                  <th>${lang === "ar" ? row.ar : row.en}</th>
                  <td>${lang === "ar" ? row.vAr : row.vEn}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;

      root.querySelectorAll("[data-thumb]").forEach((btn) => {
        btn.addEventListener("click", () => {
          imgIdx = Number(btn.dataset.thumb);
          render();
        });
      });
      root.querySelectorAll("[data-color]").forEach((btn) => {
        btn.addEventListener("click", () => {
          colorIdx = Number(btn.dataset.color);
          render();
        });
      });
      root.querySelectorAll("[data-variant]").forEach((btn) => {
        btn.addEventListener("click", () => {
          variantIdx = Number(btn.dataset.variant);
          render();
        });
      });
      document.getElementById("pdpWaBtn").addEventListener("click", () => {
        const chosenColor = lang === "ar" ? product.colors[colorIdx].ar : product.colors[colorIdx].en;
        const chosenVariant = product.variants[variantIdx];
        const chosenGov = document.getElementById("pdpGov").value;
        openWhatsApp({
          name,
          model: product.model,
          color: chosenColor,
          variant: chosenVariant,
          gov: chosenGov
        });
      });

      const relEl = document.getElementById("pdpRelatedGrid");
      if (relEl) {
        const sameCat = DATA.products.filter((p) => p.slug !== product.slug && p.cat === product.cat);
        const others = DATA.products.filter((p) => p.slug !== product.slug && p.cat !== product.cat);
        const related = [...sameCat, ...others].slice(0, 4);
        relEl.innerHTML = related.map(renderProductCard).join("");
      }
    };

    window._rerenderPage = render;
    render();
  }

  /* ================= IMEI CHECKER PAGE (/imei-check/) ================= */
  function initImeiPage() {
    const form = document.getElementById("imeiPageForm");
    if (!form) return;

    const MOCK_DB = {
      "358942109482716": {
        model: "Samsung Galaxy Z Fold 7 5G (SM-F966B)",
        statusAr: "كفالة رسمية سارية المفعول",
        statusEn: "Active Official Warranty",
        coverageAr: "صيانة معتمدة في فروع دمشق، حمص، حماة، وطرطوس",
        coverageEn: "Authorized service across Damascus, Homs, Hama & Tartous",
        expires: "2027-08-15"
      },
      "354719283746501": {
        model: "Samsung Galaxy S26 Ultra 5G (SM-S948B)",
        statusAr: "كفالة رسمية سارية المفعول",
        statusEn: "Active Official Warranty",
        coverageAr: "صيانة معتمدة بقطع غيار سامسونج الأصلية",
        coverageEn: "Authorized service with genuine Samsung replacement parts",
        expires: "2027-11-20"
      }
    };

    const input = document.getElementById("imeiPageInput");
    const result = document.getElementById("imeiPageResult");
    let lastChecked = "";

    const renderResult = (raw) => {
      const val = raw.replace(/\D/g, "");
      input.value = val;
      lastChecked = val;
      if (!val) {
        result.hidden = true;
        return;
      }
      result.hidden = false;
      if (val.length !== 15) {
        result.className = "imei-result-box invalid";
        result.innerHTML = `<strong>${t("imei.invalidTitle")}</strong><p style="margin:4px 0 0">${t("imei.invalidBody")}</p>`;
        return;
      }
      const match = MOCK_DB[val];
      if (match) {
        result.className = "imei-result-box valid";
        result.innerHTML = `
          <span class="imei-demo-tag">${t("imei.demoNotice")}</span>
          <div><strong>${t("imei.validTitle")}</strong></div>
          <div class="imei-result-grid">
            <div><strong>${lang === "ar" ? "رقم IMEI:" : "IMEI:"}</strong> <span dir="ltr">${val}</span></div>
            <div><strong>${lang === "ar" ? "الموديل:" : "Model:"}</strong> <span dir="ltr">${match.model}</span></div>
            <div><strong>${lang === "ar" ? "الحالة:" : "Status:"}</strong> ${lang === "ar" ? match.statusAr : match.statusEn}</div>
            <div><strong>${lang === "ar" ? "صلاحية الكفالة:" : "Valid Until:"}</strong> <span dir="ltr">${match.expires}</span></div>
          </div>
          <p style="margin:10px 0 0;font-size:13px">${lang === "ar" ? match.coverageAr : match.coverageEn}</p>
        `;
      } else {
        result.className = "imei-result-box unregistered";
        result.innerHTML = `
          <span class="imei-demo-tag">${t("imei.demoNotice")}</span>
          <div><strong>${t("imei.unregTitle")}</strong></div>
          <p style="margin:6px 0 0">${t("imei.unregBody")}</p>
        `;
      }
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      renderResult(input.value);
    });

    document.querySelectorAll("[data-sample-imei]").forEach((btn) => {
      btn.addEventListener("click", () => renderResult(btn.dataset.sampleImei));
    });

    window._rerenderPage = () => {
      if (lastChecked) renderResult(lastChecked);
    };
  }

  /* ================= BRANCHES PAGE (/branches/) ================= */
  function initBranchesPage() {
    const grid = document.getElementById("branchesPageGrid");
    if (!grid) return;

    let activeGov = "all";

    const render = () => {
      document.querySelectorAll("[data-gov-filter]").forEach((b) => {
        b.classList.toggle("active", b.dataset.govFilter === activeGov);
      });
      const list = activeGov === "all"
        ? DATA.branches
        : DATA.branches.filter((b) => b.gov === activeGov);

      grid.innerHTML = list.map((b) => {
        const city = lang === "ar" ? b.cityAr : b.cityEn;
        const addr = lang === "ar" ? b.addrAr : b.addrEn;
        const mapUrl = `https://www.google.com/maps/search/?api=1&query=${b.lat},${b.lng}`;
        const waUrl = buildWhatsAppUrl({
          name: lang === "ar" ? `التواصل مع فرع ${b.cityAr}` : `Contact ${b.cityEn} Branch`
        });
        return `
          <article class="branch-card">
            <div class="branch-head">
              <h3 class="branch-city">${city}</h3>
              ${b.hq ? `<span class="branch-badge">${t("branches.hq")}</span>` : ""}
            </div>
            <p class="branch-addr">${addr}</p>
            <div class="branch-hours">${t("branches.hours")}</div>
            <div class="branch-actions">
              <a href="tel:${b.tel}" class="branch-btn-call" data-track-call="${b.id}" dir="ltr">${b.displayTel}</a>
              <a href="${waUrl}" target="_blank" rel="noopener" class="branch-btn-wa">${t("branches.wa")}</a>
              <a href="${mapUrl}" target="_blank" rel="noopener" class="branch-btn-map">${t("branches.map")}</a>
            </div>
          </article>
        `;
      }).join("");
    };

    document.querySelectorAll("[data-gov-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeGov = btn.dataset.govFilter;
        render();
      });
    });

    window._rerenderPage = render;
    render();
  }

  /* ================= SHARED HEADER / EVENTS ================= */
  document.addEventListener("DOMContentLoaded", () => {
    applyStaticI18n();

    const govTrigger = document.getElementById("govTrigger");
    const govMenu = document.getElementById("govMenu");
    if (govTrigger && govMenu) {
      govTrigger.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = govMenu.classList.toggle("open");
        govTrigger.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", () => {
        govMenu.classList.remove("open");
        govTrigger.setAttribute("aria-expanded", "false");
      });
    }

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        lang = lang === "ar" ? "en" : "ar";
        localStorage.setItem("alboraq_lang", lang);
        applyStaticI18n();
        if (typeof window._rerenderPage === "function") window._rerenderPage();
      });
    }

    const mobileBtn = document.getElementById("mobileMenuBtn");
    const mobileDrawer = document.getElementById("mobileDrawer");
    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener("click", () => {
        const open = mobileDrawer.classList.toggle("open");
        mobileBtn.setAttribute("aria-expanded", String(open));
      });
    }

    document.querySelectorAll(".header-search-form").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = form.querySelector("input");
        const val = (inp ? inp.value : "").trim();
        window.location.href = val ? url(`products/?q=${encodeURIComponent(val)}`) : url("products/");
      });
    });

    document.body.addEventListener("click", (e) => {
      const waBtn = e.target.closest("[data-quick-wa]");
      if (waBtn) {
        const p = DATA.products.find((x) => x.slug === waBtn.dataset.quickWa);
        if (p) {
          openWhatsApp({
            name: lang === "ar" ? p.nameAr : p.nameEn,
            model: p.model,
            color: lang === "ar" ? p.colors[0].ar : p.colors[0].en,
            variant: p.variants[0]
          });
        }
      }
      const callLink = e.target.closest("a[href^='tel:']");
      if (callLink) fireConversion("call", callLink.getAttribute("href"));
    });

    initHome();
    initCatalog();
    initProductDetail();
    initImeiPage();
    initBranchesPage();
  });
})();
