/* ==========================================================================
   CAMAND INVERSIONES — Catálogo Web — lógica de la interfaz
   Requiere que assets/js/data.js haya definido CAMAND_CATEGORIES y CAMAND_PRODUCTS
   ========================================================================== */

(function () {
  "use strict";

  const CATEGORIES = window.CAMAND_CATEGORIES || [];
  const PRODUCTS = window.CAMAND_PRODUCTS || [];
  const WHATSAPP_NUMBERS = ["573123568098", "573133775717"];
  const PRIMARY_WHATSAPP = WHATSAPP_NUMBERS[0];

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  function waLink(message) {
    return `https://wa.me/${PRIMARY_WHATSAPP}?text=${encodeURIComponent(message)}`;
  }

  // Escapa cualquier texto antes de insertarlo en HTML (innerHTML o atributos)
  // para evitar inyección de HTML/JS, sea el texto de datos propios o escrito
  // por el usuario (p. ej. el buscador).
  const ESCAPE_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch]);
  }

  function slugify(s) {
    return s
      .toString()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  /* ---------------------------------------------------------------------
     Render: category quick-nav chips
  --------------------------------------------------------------------- */
  function renderCategoryChips() {
    const track = $("#catNavTrack");
    if (!track) return;
    const allChip = `<button class="chip active" data-target="all">Todo <span class="count">${PRODUCTS.length}</span></button>`;
    const chips = CATEGORIES.map((c) => {
      const count = PRODUCTS.filter((p) => p.categorySlug === c.slug).length;
      return `<button class="chip" data-target="${escapeHTML(c.slug)}">${escapeHTML(c.name)} <span class="count">${count}</span></button>`;
    }).join("");
    track.innerHTML = allChip + chips;

    track.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      $$(".chip", track).forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.dataset.target;
      filterCategory(target);
      if (target !== "all") {
        const section = document.getElementById("cat-" + target);
        if (section) {
          const y = section.getBoundingClientRect().top + window.scrollY - 130;
          window.scrollTo({ top: y, behavior: "smooth" });
        }
      }
    });
  }

  function filterCategory(slug) {
    $$(".category-block").forEach((block) => {
      block.style.display = slug === "all" || block.dataset.slug === slug ? "" : "none";
    });
  }

  /* ---------------------------------------------------------------------
     Render: category showcase (hero grid)
  --------------------------------------------------------------------- */
  function renderShowcase() {
    const wrap = $("#catShowcase");
    if (!wrap) return;
    wrap.innerHTML = CATEGORIES.map((c) => {
      const first = PRODUCTS.find((p) => p.categorySlug === c.slug);
      const img = first ? first.image : "";
      const slug = escapeHTML(c.slug);
      const name = escapeHTML(c.name);
      return `
        <a href="#cat-${slug}" class="cat-card" data-scroll-target="${slug}">
          <img src="${escapeHTML(img)}" alt="${name}" loading="lazy">
          <div class="cat-card-label">
            <span>${c.count} productos</span>
            <strong>${name}</strong>
          </div>
        </a>`;
    }).join("");
  }

  /* ---------------------------------------------------------------------
     Render: full catalog grouped by category
  --------------------------------------------------------------------- */
  function productCard(p) {
    // El mensaje de WhatsApp usa el texto crudo: encodeURIComponent ya lo
    // vuelve seguro para una URL, así que no debe pasar por escapeHTML
    // (si no, WhatsApp mostraría entidades como "&amp;" en vez de "&").
    const msg = `Hola Camand Inversiones, quiero cotizar: ${p.name} (${p.category})`;
    const waHref = escapeHTML(waLink(msg));
    const name = escapeHTML(p.name);
    const category = escapeHTML(p.category);
    const image = escapeHTML(p.image);
    return `
      <article class="product-card reveal" data-name="${escapeHTML(p.name.toLowerCase())}" data-cat="${escapeHTML(p.category.toLowerCase())}">
        <div class="product-media">
          <span class="product-badge">${category}</span>
          <img src="${image}" alt="${name}" loading="lazy" width="300" height="300">
        </div>
        <div class="product-body">
          <span class="product-cat-label">${category}</span>
          <h4>${name}</h4>
          <div class="product-actions">
            <button class="quote-btn" data-wa="${waHref}">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.6.1-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.1.2-.3.3-.5.1-.2 0-.4 0-.5C10 9 9.5 7.7 9.3 7.2c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3 4.8 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.5-.3z"/><path d="M12 2C6.5 2 2 6.5 2 12c0 1.9.5 3.7 1.5 5.3L2 22l4.8-1.5c1.5.8 3.3 1.3 5.2 1.3 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.3c-1.7 0-3.4-.5-4.8-1.3l-.3-.2-3.2 1 1-3.2-.2-.3C3.5 15 3 13.5 3 12c0-5 4-9 9-9s9 4 9 9-4 9-9 9z"/></svg>
              Cotizar
            </button>
            <button class="zoom-btn" data-zoom="${image}" data-name="${name}" data-cat="${category}" data-wa="${waHref}" aria-label="Ver imagen ampliada">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/></svg>
            </button>
          </div>
        </div>
      </article>`;
  }

  function renderCatalog() {
    const wrap = $("#catalogWrap");
    if (!wrap) return;
    wrap.innerHTML = CATEGORIES.map((c) => {
      const items = PRODUCTS.filter((p) => p.categorySlug === c.slug);
      if (!items.length) return "";
      const slug = escapeHTML(c.slug);
      return `
        <section class="category-block" id="cat-${slug}" data-slug="${slug}">
          <div class="category-title">
            <h3>${escapeHTML(c.name)}</h3>
            <span class="cat-count">${items.length} referencias</span>
          </div>
          <div class="product-grid">
            ${items.map(productCard).join("")}
          </div>
        </section>`;
    }).join("");

    $("#totalProductsStat") && ($("#totalProductsStat").textContent = PRODUCTS.length + "+");
    $("#totalCatStat") && ($("#totalCatStat").textContent = CATEGORIES.length);
  }

  /* ---------------------------------------------------------------------
     Render: main nav links from categories
  --------------------------------------------------------------------- */
  function renderMainNav() {
    const nav = $("#mainNavLinks");
    const mobileNav = $("#mobileNavLinks");
    const firstSlug = escapeHTML(CATEGORIES[0] ? CATEGORIES[0].slug : "");
    if (nav) {
      nav.innerHTML =
        `<a href="#inicio" class="active">Inicio</a>` +
        `<a href="#catalogo">Catálogo</a>` +
        `<a href="#cat-${firstSlug}">Categorías</a>` +
        `<a href="#contacto">Contacto</a>`;
    }
    if (mobileNav) {
      mobileNav.innerHTML =
        `<a href="#inicio">Inicio</a>` +
        CATEGORIES.map((c) => `<a href="#cat-${escapeHTML(c.slug)}">${escapeHTML(c.name)}</a>`).join("") +
        `<a href="#contacto">Contacto</a>`;
    }
  }

  /* ---------------------------------------------------------------------
     Quote buttons (event delegation) — abren WhatsApp
  --------------------------------------------------------------------- */
  function bindQuoteButtons() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-wa]");
      if (!btn) return;
      if (btn.classList.contains("zoom-btn")) return; // handled separately
      window.open(btn.dataset.wa, "_blank", "noopener");
    });
  }

  /* ---------------------------------------------------------------------
     Lightbox
  --------------------------------------------------------------------- */
  function initLightbox() {
    const lb = $("#lightbox");
    if (!lb) return;
    const img = $("#lightboxImg");
    const name = $("#lightboxName");
    const cat = $("#lightboxCat");
    const waBtn = $("#lightboxWa");

    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".zoom-btn");
      if (!btn) return;
      img.src = btn.dataset.zoom;
      img.alt = btn.dataset.name;
      name.textContent = btn.dataset.name;
      cat.textContent = btn.dataset.cat;
      waBtn.href = btn.dataset.wa;
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
    });

    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target.closest(".lightbox-close")) {
        lb.classList.remove("open");
        document.body.style.overflow = "";
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        lb.classList.remove("open");
        document.body.style.overflow = "";
      }
    });
  }

  /* ---------------------------------------------------------------------
     Búsqueda
  --------------------------------------------------------------------- */
  function initSearch() {
    const panel = $("#searchPanel");
    const input = $("#searchInput");
    const results = $("#searchResults");
    const openBtns = $$("[data-open-search]");
    const closeBtn = $("#searchClose");
    if (!panel || !input) return;

    function open() {
      panel.classList.add("open");
      document.body.style.overflow = "hidden";
      setTimeout(() => input.focus(), 150);
    }
    function close() {
      panel.classList.remove("open");
      document.body.style.overflow = "";
      input.value = "";
      results.innerHTML = "";
    }

    openBtns.forEach((b) => b.addEventListener("click", open));
    closeBtn && closeBtn.addEventListener("click", close);
    panel.addEventListener("click", (e) => { if (e.target === panel) close(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); open(); }
      if (e.key === "Escape") close();
    });

    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) { results.innerHTML = ""; return; }
      const matches = PRODUCTS.filter(
        (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      ).slice(0, 24);
      results.innerHTML = matches
        .map(
          (p) => `
          <div class="search-result-item" data-slug="${escapeHTML(p.categorySlug)}">
            <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy">
            <div>
              <div class="sr-name">${escapeHTML(p.name)}</div>
              <div class="sr-cat">${escapeHTML(p.category)}</div>
            </div>
          </div>`
        )
        .join("") || `<p style="color:var(--text-inverse-soft);padding:14px 10px;">Sin resultados para “${escapeHTML(q)}”.</p>`;
    });

    results.addEventListener("click", (e) => {
      const item = e.target.closest(".search-result-item");
      if (!item) return;
      close();
      const section = document.getElementById("cat-" + item.dataset.slug);
      if (section) {
        setTimeout(() => {
          const y = section.getBoundingClientRect().top + window.scrollY - 130;
          window.scrollTo({ top: y, behavior: "smooth" });
        }, 100);
      }
    });
  }

  /* ---------------------------------------------------------------------
     Menú móvil
  --------------------------------------------------------------------- */
  function initMobileMenu() {
    const toggle = $("#navToggle");
    const menu = $("#mobileMenu");
    if (!toggle || !menu) return;
    toggle.addEventListener("click", () => {
      menu.classList.toggle("open");
      document.body.style.overflow = menu.classList.contains("open") ? "hidden" : "";
    });
    menu.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        menu.classList.remove("open");
        document.body.style.overflow = "";
      }
    });
  }

  /* ---------------------------------------------------------------------
     Scroll spy + back to top
  --------------------------------------------------------------------- */
  function initScrollBehaviour() {
    const toTop = $("#toTop");
    window.addEventListener("scroll", () => {
      if (toTop) toTop.classList.toggle("show", window.scrollY > 700);
    });
    toTop && toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    const sections = $$("[id^='cat-'], #inicio, #contacto");
    const navLinks = $$("#mainNavLinks a");
    if (!sections.length || !navLinks.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
  }

  function initReveal() {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    // Delay to allow dynamic content to render first
    setTimeout(() => $$(".reveal").forEach((el) => observer.observe(el)), 50);
  }

  /* ---------------------------------------------------------------------
     Formulario de cotización → WhatsApp
  --------------------------------------------------------------------- */
  function initForm() {
    const form = $("#quoteForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const nombre = (data.get("nombre") || "").toString().trim();
      const negocio = (data.get("negocio") || "").toString().trim();
      const categoria = (data.get("categoria") || "").toString().trim();
      const mensaje = (data.get("mensaje") || "").toString().trim();

      let text = `Hola Camand Inversiones, soy ${nombre || "un cliente interesado"}`;
      if (negocio) text += ` de ${negocio}`;
      text += `.`;
      if (categoria) text += ` Me interesa la categoría: ${categoria}.`;
      if (mensaje) text += ` ${mensaje}`;

      window.open(waLink(text), "_blank", "noopener");
    });
  }

  /* ---------------------------------------------------------------------
     Año dinámico en footer
  --------------------------------------------------------------------- */
  function setYear() {
    const el = $("#currentYear");
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------------------
     Select de categorías (formulario) y lista de categorías del footer
  --------------------------------------------------------------------- */
  function renderExtras() {
    const sel = $("#categoria");
    if (sel) {
      CATEGORIES.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.name; // textContent/value vía DOM: no necesita escape
        opt.textContent = c.name;
        sel.appendChild(opt);
      });
    }
    const footerCats = $("#footerCats");
    if (footerCats) {
      footerCats.innerHTML = CATEGORIES.slice(0, 6)
        .map((c) => `<li><a href="#cat-${escapeHTML(c.slug)}">${escapeHTML(c.name)}</a></li>`)
        .join("");
    }
  }

  /* ---------------------------------------------------------------------
     Init
  --------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    CATEGORIES.forEach((c) => {
      c.count = PRODUCTS.filter((p) => p.categorySlug === c.slug).length;
    });

    renderMainNav();
    renderShowcase();
    renderCategoryChips();
    renderCatalog();
    renderExtras();
    bindQuoteButtons();
    initLightbox();
    initSearch();
    initMobileMenu();
    initScrollBehaviour();
    initReveal();
    initForm();
    setYear();
  });
})();
