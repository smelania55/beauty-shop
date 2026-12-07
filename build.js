const fs = require("fs");
const path = require("path");

const DOMAIN = "https://www.beauty-shop.info";
const TODAY = new Date().toISOString().split("T")[0];

// Parse semicolon-separated CSV safely
function parseCSV(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8").trim();
  const lines = raw.split(/\r?\n/);
  const headers = lines[0].split(";").map((h) => h.trim());

  return lines
    .slice(1)
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const values = line.split(";");
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = (values[idx] || "").trim();
      });
      return obj;
    });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDateRo(isoDate) {
  if (!isoDate) return "";
  const months = [
    "Ianuarie",
    "Februarie",
    "Martie",
    "Aprilie",
    "Mai",
    "Iunie",
    "Iulie",
    "August",
    "Septembrie",
    "Octombrie",
    "Noiembrie",
    "Decembrie",
  ];
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const mIndex = parseInt(parts[1], 10) - 1;
  return `${parseInt(parts[2], 10)} ${months[mIndex] || parts[1]} ${parts[0]}`;
}

function renderVideoHtml(videoUrl, title) {
  if (!videoUrl) return "";
  const url = String(videoUrl).trim();
  if (!url) return "";

  // YouTube Shorts (9:16 vertical)
  const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,})/);
  if (shortsMatch) {
    const id = shortsMatch[1];
    return `<div class="article-video-wrap" style="max-width: 360px; margin: 28px auto; aspect-ratio: 9 / 16; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.08);">
          <iframe src="https://www.youtube-nocookie.com/embed/${escapeHtml(id)}" title="${escapeHtml(title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="width: 100%; height: 100%; border: 0;"></iframe>
        </div>`;
  }

  // YouTube standard (watch?v= sau youtu.be/) (16:9)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/,
  );
  if (ytMatch) {
    const id = ytMatch[1];
    return `<div class="article-video-wrap" style="margin: 28px 0; aspect-ratio: 16 / 9; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.08);">
          <iframe src="https://www.youtube-nocookie.com/embed/${escapeHtml(id)}" title="${escapeHtml(title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="width: 100%; height: 100%; border: 0;"></iframe>
        </div>`;
  }

  // Fișier video local (.mp4 / .webm)
  return `<div class="article-video-wrap" style="margin: 28px 0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.08);">
        <video src="${escapeHtml(url)}" controls playsinline preload="metadata" style="width: 100%; display: block; max-height: 540px; background: #000;"></video>
      </div>`;
}

function renderProductCard(prod, articlesBySlug) {
  const hasArticle = prod.articol_slug && articlesBySlug[prod.articol_slug];
  const articleHref = hasArticle ? `${prod.articol_slug}.html` : "";

  const imgHtml = prod.imagine_url
    ? `<div class="product-img-wrap"><img src="${escapeHtml(prod.imagine_url)}" alt="${escapeHtml(prod.imagine_alt || prod.nume)}" title="${escapeHtml(prod.imagine_title || prod.nume)}" loading="lazy"></div>`
    : "";

  const titleHtml = hasArticle
    ? `<h3><a href="${articleHref}" class="product-title-link">${escapeHtml(prod.nume)}</a></h3>`
    : `<h3>${escapeHtml(prod.nume)}</h3>`;

  const actionsHtml = hasArticle
    ? `<div class="product-actions">
        <a href="${articleHref}" class="guide-link" style="text-align: center; font-size: 0.92rem;">Citește recenzia completă &rarr;</a>
        <a href="${escapeHtml(prod.link_afiliat || "#")}" class="btn-affiliate" rel="sponsored nofollow noopener" target="_blank">Vezi prețul în magazin</a>
      </div>`
    : `<a href="${escapeHtml(prod.link_afiliat || "#")}" class="btn-affiliate" rel="sponsored nofollow noopener" target="_blank">Vezi prețul în magazin</a>`;

  return `        <article class="product-card">
          <div>
            ${imgHtml}
            <span class="product-tag">${escapeHtml(prod.tag)}</span>
            ${titleHtml}
            <p class="product-desc">${escapeHtml(prod.descriere_scurta)}</p>
          </div>
          ${actionsHtml}
        </article>`;
}

function renderLayout({
  title,
  metaDescription,
  canonicalPath,
  breadcrumbHtml,
  h1,
  lead,
  metaLineHtml = "",
  contentHtml,
  jsonLdObj,
}) {
  const jsonLdScript = jsonLdObj
    ? `\n  <script type="application/ld+json">\n${JSON.stringify(jsonLdObj, null, 2)}\n  </script>`
    : "";

  return `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${escapeHtml(metaDescription)}">
  <link rel="canonical" href="${DOMAIN}${canonicalPath}">
  <title>${escapeHtml(title)} | Beauty-Shop</title>
  <link rel="stylesheet" href="style.css">${jsonLdScript}
</head>
<body>

  <!-- Header -->
  <div id="header-placeholder"></div>

  <!-- Antet Pagină -->
  <section class="page-header">
    <div class="container">
      <div class="breadcrumb">${breadcrumbHtml}</div>
      <h1>${escapeHtml(h1)}</h1>
      <p>${escapeHtml(lead)}</p>
      ${metaLineHtml}
    </div>
  </section>

  <!-- Conținut Principal -->
  <main class="section">
    <div class="container">
${contentHtml}
    </div>
  </main>

  <!-- Footer -->
  <div id="footer-placeholder"></div>

  <script src="script.js"></script>
</body>
</html>
`;
}

// Configurația categoriilor și subcategoriilor
const CATEGORY_PAGES = [
  {
    file: "ingrijirea-tenului.html",
    cleanPath: "/ingrijirea-tenului",
    name: "Îngrijirea tenului",
    title: "Îngrijirea Tenului – Dermatocosmetice și Rutine Eficiente",
    metaDesc:
      "Descoperă cele mai bune produse pentru îngrijirea tenului: geluri de curățare, seruri cu acid hialuronic, retinol și creme cu SPF 50.",
    lead: "Produse dermatocosmetice de bază pentru o rutină zilnică echilibrată: curățare blândă, hidratare profundă și protecție solară.",
    filter: (p) => p.categorie === "ingrijirea-tenului",
    limit: 4,
    subcats: [
      {
        href: "curatare-ten.html",
        icon: "🫧",
        title: "Curățare & Demachiere",
        desc: "Geluri spumante, emulsii hidratante și ape micelare.",
      },
      {
        href: "hidratare-seruri.html",
        icon: "💧",
        title: "Creme & Seruri active",
        desc: "Acid hialuronic, niacinamidă, vitamina C și creme reparatoare.",
      },
      {
        href: "protectie-solara-spf.html",
        icon: "☀️",
        title: "Protecție solară SPF 50",
        desc: "Fluide invizibile și creme cu protecție ridicată pentru orice ten.",
      },
      {
        href: "anti-aging.html",
        icon: "✨",
        title: "Îngrijire Anti-Aging",
        desc: "Formule cu retinol, peptide și antioxidanți pentru fermitate.",
      },
    ],
  },
  {
    file: "curatare-ten.html",
    cleanPath: "/curatare-ten",
    parent: {
      name: "Îngrijirea tenului",
      href: "ingrijirea-tenului.html",
      cleanPath: "/ingrijirea-tenului",
    },
    name: "Curățare & Demachiere",
    title: "Curățare & Demachiere Ten – Geluri și Ape Micelare",
    metaDesc:
      "Top produse pentru curățarea zilnică a tenului și demachiere blândă, recomandate de dermatologi.",
    lead: "Primul pas esențial pentru un ten curat și sănătos: produse blânde care îndepărtează impuritățile fără să afecteze bariera pielii.",
    filter: (p) => p.subcategorie === "curatare-ten",
    extraBanner:
      '<div class="info-banner"><h3>Nu știi ce gel de curățare ți se potrivește?</h3><p>Citește analiza noastră detaliată între cele mai populare două formule dermatocosmetice.</p><a href="ghiduri-comparatii.html" class="guide-link">CeraVe vs. La Roche-Posay: Vezi comparația &rarr;</a></div>',
  },
  {
    file: "hidratare-seruri.html",
    cleanPath: "/hidratare-seruri",
    parent: {
      name: "Îngrijirea tenului",
      href: "ingrijirea-tenului.html",
      cleanPath: "/ingrijirea-tenului",
    },
    name: "Creme & Seruri active",
    title: "Creme Hidratante & Seruri Active – Acid Hialuronic și Niacinamidă",
    metaDesc:
      "Cele mai eficiente seruri și creme hidratante pentru refacerea barierei cutanate și luminozitate.",
    lead: "Ingrediente active dovedite clinic – acid hialuronic, niacinamidă, ceramide și vitamina C – pentru hidratare și uniformizarea tenului.",
    filter: (p) => p.subcategorie === "hidratare-seruri",
  },
  {
    file: "protectie-solara-spf.html",
    cleanPath: "/protectie-solara-spf",
    parent: {
      name: "Îngrijirea tenului",
      href: "ingrijirea-tenului.html",
      cleanPath: "/ingrijirea-tenului",
    },
    name: "Protecție solară SPF 50",
    title: "Protecție Solară SPF 50+ pentru Ten – Formule Lejere",
    metaDesc:
      "Cele mai bune creme și fluide cu SPF 50+ pentru față, fără peliculă albă, potrivite sub machiaj.",
    lead: "Protecția UV zilnică este cel mai eficient gest anti-aging. Am selectat formule lejere care se absorb rapid și nu încarcă tenul.",
    filter: (p) => p.subcategorie === "protectie-solara-spf",
  },
  {
    file: "anti-aging.html",
    cleanPath: "/anti-aging",
    parent: {
      name: "Îngrijirea tenului",
      href: "ingrijirea-tenului.html",
      cleanPath: "/ingrijirea-tenului",
    },
    name: "Îngrijire Anti-Aging",
    title: "Îngrijire Anti-Aging – Retinol, Peptide și Vitamina C",
    metaDesc:
      "Produse anti-aging eficiente cu retinol, vitamina C și peptide pentru reducerea ridurilor fine și fermitate.",
    lead: "Formule concentrate cu ingrediente active recunoscute pentru stimularea colagenului, netezirea liniilor fine și redarea fermității pielii.",
    filter: (p) => p.subcategorie === "anti-aging",
  },
  {
    file: "machiaj.html",
    cleanPath: "/machiaj",
    name: "Machiaj",
    title: "Machiaj – Fonduri de Ten, Rimeluri și Rujuri Clasice",
    metaDesc:
      "Descoperă cele mai populare produse de machiaj evergreen: fonduri de ten rezistente, rimeluri pentru volum și rujuri.",
    lead: "Produse iconice de machiaj care oferă rezistență, acoperire naturală și rezultate sigure zi de zi.",
    filter: (p) => p.categorie === "machiaj",
    limit: 4,
    subcats: [
      {
        href: "machiaj-ten.html",
        icon: "✨",
        title: "Fond de ten & Corector",
        desc: "Acoperire naturală sau mare, rezistență la transfer și anticearcăne.",
      },
      {
        href: "machiaj-ochi.html",
        icon: "👁️",
        title: "Rimel & Machiaj ochi",
        desc: "Mascara pentru volum și alungire, tușuri rezistente și farduri neutre.",
      },
      {
        href: "machiaj-buze.html",
        icon: "💋",
        title: "Rujuri & Îngrijire buze",
        desc: "Rujuri mate rezistente, gloss-uri hidratante și uleiuri de buze.",
      },
    ],
  },
  {
    file: "machiaj-ten.html",
    cleanPath: "/machiaj-ten",
    parent: { name: "Machiaj", href: "machiaj.html", cleanPath: "/machiaj" },
    name: "Fond de ten & Corector",
    title: "Fond de Ten & Corector – Acoperire și Rezistență",
    metaDesc:
      "Top fonduri de ten, BB cream-uri și corectoare pentru un ten uniform și luminos.",
    lead: "De la formule lejere pentru zi cu zi până la fonduri de ten cu rezistență ridicată pentru evenimente.",
    filter: (p) => p.subcategorie === "machiaj-ten",
  },
  {
    file: "machiaj-ochi.html",
    cleanPath: "/machiaj-ochi",
    parent: { name: "Machiaj", href: "machiaj.html", cleanPath: "/machiaj" },
    name: "Rimel & Machiaj ochi",
    title: "Rimel & Machiaj Ochi – Mascara pentru Volum și Alungire",
    metaDesc:
      "Cele mai apreciate rimeluri, eyelinere și palete de farduri în tonuri neutre.",
    lead: "Produse esențiale pentru definirea privirii, de la mascara virală până la tușuri rezistente la apă.",
    filter: (p) => p.subcategorie === "machiaj-ochi",
  },
  {
    file: "machiaj-buze.html",
    cleanPath: "/machiaj-buze",
    parent: { name: "Machiaj", href: "machiaj.html", cleanPath: "/machiaj" },
    name: "Rujuri & Îngrijire buze",
    title: "Rujuri & Îngrijire Buze – Rujuri Rezistente și Uleiuri Hidratante",
    metaDesc:
      "Cele mai vândute rujuri mate rezistente la transfer, gloss-uri și balsamuri de buze.",
    lead: "Nuanțe clasice nude, roșu intens și formule hidratante pentru buze catifelate.",
    filter: (p) => p.subcategorie === "machiaj-buze",
  },
  {
    file: "parfumuri.html",
    cleanPath: "/parfumuri",
    name: "Parfumuri",
    title: "Parfumuri Damă, Bărbați și Arăbești – Top Arome Persistente",
    metaDesc:
      "Selecție de parfumuri originale bestseller pentru femei, bărbați și parfumuri arăbești persistente.",
    lead: "Arome iconice cu persistență excelentă, de la parfumuri clasice de designer până la cele mai căutate parfumuri arăbești.",
    filter: (p) => p.categorie === "parfumuri",
    limit: 4,
    subcats: [
      {
        href: "parfumuri-dama.html",
        icon: "🌸",
        title: "Parfumuri Damă (Top)",
        desc: "Arome florale, vanilate și orientale care atrag complimente.",
      },
      {
        href: "parfumuri-barbati.html",
        icon: "🖤",
        title: "Parfumuri Bărbați (Top)",
        desc: "Parfumuri lemnoase, proaspete și condimentate cu siaj puternic.",
      },
      {
        href: "parfumuri-arabesti.html",
        icon: "✨",
        title: "Parfumuri Arăbești",
        desc: "Arome intense de la Lattafa și Armaf cu raport calitate-preț excelent.",
      },
    ],
  },
  {
    file: "parfumuri-dama.html",
    cleanPath: "/parfumuri-dama",
    parent: {
      name: "Parfumuri",
      href: "parfumuri.html",
      cleanPath: "/parfumuri",
    },
    name: "Parfumuri Damă (Top)",
    title: "Parfumuri Damă – Top Cele Mai Persistente Parfumuri pentru Femei",
    metaDesc:
      "Descoperă cele mai iubite parfumuri de damă: YSL Libre, Lancôme La Vie Est Belle, Carolina Herrera Good Girl și Armani My Way.",
    lead: "Parfumuri feminine elegante, cu siaj memorabil, potrivite atât pentru zi, cât și pentru seară.",
    filter: (p) => p.subcategorie === "parfumuri-dama",
  },
  {
    file: "parfumuri-barbati.html",
    cleanPath: "/parfumuri-barbati",
    parent: {
      name: "Parfumuri",
      href: "parfumuri.html",
      cleanPath: "/parfumuri",
    },
    name: "Parfumuri Bărbați (Top)",
    title: "Parfumuri Bărbați – Top Parfumuri Masculine Persistente",
    metaDesc:
      "Cele mai apreciate parfumuri bărbătești: Dior Sauvage, Bleu de Chanel, Armani Acqua di Giò și Paco Rabanne 1 Million.",
    lead: "Parfumuri masculine versatile și carismatice, de la note citrice proaspete până la esențe lemnoase intense.",
    filter: (p) => p.subcategorie === "parfumuri-barbati",
  },
  {
    file: "parfumuri-arabesti.html",
    cleanPath: "/parfumuri-arabesti",
    parent: {
      name: "Parfumuri",
      href: "parfumuri.html",
      cleanPath: "/parfumuri",
    },
    name: "Parfumuri Arăbești",
    title: "Parfumuri Arăbești Persistente – Lattafa, Armaf și Afnan",
    metaDesc:
      "Cele mai populare parfumuri arăbești cu persistență ridicată și preț accesibil.",
    lead: "Concentrații bogate, note orientale complexe și o persistență care rivalizează cu parfumurile de nișă.",
    filter: (p) => p.subcategorie === "parfumuri-arabesti",
  },
  {
    file: "ingrijirea-parului.html",
    cleanPath: "/ingrijirea-parului",
    name: "Îngrijirea părului",
    title:
      "Îngrijirea Părului – Uleiuri Reparatoare, Măști și Protecție Termică",
    metaDesc:
      "Produse profesionale pentru îngrijirea părului: Moroccanoil, Olaplex, Kérastase și L'Oréal Professionnel.",
    lead: "Tratamente profesionale pentru hidratare, repararea firului deteriorat, strălucire și protecție împotriva căldurii.",
    filter: (p) => p.categorie === "ingrijirea-parului",
  },
  {
    file: "recomandari.html",
    cleanPath: "/recomandari",
    name: "Recomandări de top (Selecție Evergreen)",
    title: "Recomandări de Top – Cele Mai Căutate Produse Cosmetice Evergreen",
    metaDesc:
      "Selecția completă cu cele mai apreciate produse evergreen din îngrijirea tenului, machiaj, parfumuri și îngrijirea părului.",
    lead: "Produsele cu cele mai bune recenzii și cea mai mare recurență, pe care te poți baza în orice sezon.",
    filter: (p) => p.top_bestseller.toLowerCase() === "da",
  },
];

function build() {
  const produse = parseCSV(path.join(__dirname, "data", "produse.csv"));
  const articole = JSON.parse(
    fs.readFileSync(path.join(__dirname, "data", "articole.json"), "utf-8"),
  );

  const produseById = {};
  produse.forEach((p) => {
    produseById[p.id] = p;
  });

  const articlesBySlug = {};
  articole.forEach((a) => {
    articlesBySlug[a.slug] = a;
  });

  const sitemapUrls = [
    { loc: `${DOMAIN}/`, lastmod: TODAY, changefreq: "daily", priority: "1.0" },
  ];

  // 1. Generează paginile de categorii și Recomandări de top
  CATEGORY_PAGES.forEach((cfg) => {
    let matched = produse.filter(cfg.filter);
    if (cfg.limit) matched = matched.slice(0, cfg.limit);

    let subcatsHtml = "";
    if (cfg.subcats && cfg.subcats.length) {
      subcatsHtml =
        '      <div class="categories-grid" style="margin-bottom: 44px;">\n' +
        cfg.subcats
          .map(
            (sc) => `        <a href="${sc.href}" class="category-card">
          <div class="cat-icon">${sc.icon}</div>
          <h3>${escapeHtml(sc.title)}</h3>
          <p>${escapeHtml(sc.desc)}</p>
        </a>`,
          )
          .join("\n") +
        '\n      </div>\n      <div class="section-header-left"><h2>Produse vedetă</h2><p>Cele mai apreciate alegeri evergreen</p></div>\n';
    }

    const productsGridHtml =
      '      <div class="products-grid">\n' +
      matched.map((p) => renderProductCard(p, articlesBySlug)).join("\n") +
      "\n      </div>" +
      (cfg.extraBanner ? `\n      ${cfg.extraBanner}` : "");

    const breadcrumbHtml = cfg.parent
      ? `<a href="index.html">Acasă</a> / <a href="${cfg.parent.href}">${escapeHtml(cfg.parent.name)}</a> / ${escapeHtml(cfg.name)}`
      : `<a href="index.html">Acasă</a> / ${escapeHtml(cfg.name)}`;

    const breadcrumbElements = [
      { "@type": "ListItem", position: 1, name: "Acasă", item: `${DOMAIN}/` },
    ];
    if (cfg.parent) {
      breadcrumbElements.push({
        "@type": "ListItem",
        position: 2,
        name: cfg.parent.name,
        item: `${DOMAIN}${cfg.parent.cleanPath}`,
      });
      breadcrumbElements.push({
        "@type": "ListItem",
        position: 3,
        name: cfg.name,
        item: `${DOMAIN}${cfg.cleanPath}`,
      });
    } else {
      breadcrumbElements.push({
        "@type": "ListItem",
        position: 2,
        name: cfg.name,
        item: `${DOMAIN}${cfg.cleanPath}`,
      });
    }

    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "BreadcrumbList", itemListElement: breadcrumbElements },
        {
          "@type": "ItemList",
          name: cfg.name,
          itemListElement: matched.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.nume,
          })),
        },
      ],
    };

    const html = renderLayout({
      title: cfg.title,
      metaDescription: cfg.metaDesc,
      canonicalPath: cfg.cleanPath,
      breadcrumbHtml,
      h1: cfg.name,
      lead: cfg.lead,
      contentHtml: subcatsHtml + productsGridHtml,
      jsonLdObj: jsonLd,
    });

    fs.writeFileSync(path.join(__dirname, cfg.file), html, "utf-8");
    sitemapUrls.push({
      loc: `${DOMAIN}${cfg.cleanPath}`,
      lastmod: TODAY,
      changefreq: "weekly",
      priority: cfg.parent ? "0.8" : "0.9",
    });
  });

  // 2. Generează toate articolele din data/articole.json
  articole.forEach((art) => {
    const prod = produseById[String(art.produs_id)] || {};
    const imgUrl = (art.imagine && art.imagine.url) || prod.imagine_url || "";
    const imgAlt =
      (art.imagine && art.imagine.alt) ||
      prod.imagine_alt ||
      prod.nume ||
      art.titlu;
    const imgTitle =
      (art.imagine && art.imagine.title) || prod.imagine_title || art.titlu;
    const affiliateLink =
      prod.link_afiliat && prod.link_afiliat !== "#"
        ? prod.link_afiliat
        : art.link_afiliat || "#";
    const prodName = prod.nume || art.titlu;
    const autor = art.autor || "Echipa Beauty-Shop";
    const dataPub = art.data_publicare || TODAY;
    const dataMod = art.data_actualizare || dataPub;

    const categoryHref = prod.categorie
      ? `${prod.categorie}.html`
      : "recomandari.html";
    const categoryAffLink = art.link_categorie_afiliat || categoryHref;
    const categoryAffIsExternal = Boolean(art.link_categorie_afiliat);
    const categoryBtnText =
      art.text_buton_categorie || "Vezi toată gama în magazin";

    const isOrg =
      autor.toLowerCase().includes("beauty-shop") ||
      autor.toLowerCase().includes("echipa");

    const metaLineHtml = `<div class="article-meta-bar">De <strong>${escapeHtml(autor)}</strong> • Publicat: ${formatDateRo(dataPub)} • Actualizat: ${formatDateRo(dataMod)}</div>`;

    const mainImageHtml = imgUrl
      ? `<figure class="article-hero-figure"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(imgAlt)}" title="${escapeHtml(imgTitle)}" loading="eager"></figure>`
      : "";

    const videoHtml = renderVideoHtml(art.video_url, prodName);

    const proHtml = (art.pro || [])
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("\n              ");
    const contraHtml = (art.contra || [])
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("\n              ");

    const faqHtml = (art.faq || [])
      .map(
        (f) => `          <div class="faq-item">
            <h3>${escapeHtml(f.q)}</h3>
            <p>${escapeHtml(f.a)}</p>
          </div>`,
      )
      .join("\n");

    const secondaryBtnHtml = categoryAffIsExternal
      ? `<a href="${escapeHtml(categoryAffLink)}" class="btn-secondary-outline" rel="sponsored nofollow noopener" target="_blank">${escapeHtml(categoryBtnText)}</a>`
      : `<a href="${escapeHtml(categoryHref)}" class="btn-secondary-outline">Explorează categoria pe site</a>`;

    const contentHtml = `      <article class="seo-article">
        ${mainImageHtml}
        <div class="article-intro">
          ${art.intro || ""}
        </div>

        ${videoHtml}

        <div class="cta-box">
          <div class="cta-box-info">
            <span class="product-tag" style="margin-bottom: 6px;">${escapeHtml(prod.tag || "Recomandare Evergreen")}</span>
            <h3>${escapeHtml(prodName)}</h3>
            <p>Verifică disponibilitatea, prețul actualizat sau explorează alternativele din aceeași gamă.</p>
          </div>
          <div class="cta-buttons-group">
            <a href="${escapeHtml(affiliateLink)}" class="btn-affiliate" rel="sponsored nofollow noopener" target="_blank">Vezi oferta în magazin</a>
            ${secondaryBtnHtml}
          </div>
        </div>

        ${art.continut_html || ""}

        <h2>Avantaje și dezavantaje (Pro și Contra)</h2>
        <div class="pros-cons-grid">
          <div class="pros-box">
            <h3>Avantaje (Pro)</h3>
            <ul>
              ${proHtml}
            </ul>
          </div>
          <div class="cons-box">
            <h3>Dezavantaje (Contra)</h3>
            <ul>
              ${contraHtml}
            </ul>
          </div>
        </div>

        <div class="cta-box cta-box-highlight">
          <div class="cta-box-info">
            <h3>Verdict Beauty-Shop: Merită cumpărat?</h3>
            <p>${escapeHtml(art.verdict || "")}</p>
          </div>
          <div class="cta-buttons-group">
            <a href="${escapeHtml(affiliateLink)}" class="btn-affiliate" rel="sponsored nofollow noopener" target="_blank">Verifică prețul în magazin</a>
            ${secondaryBtnHtml}
          </div>
        </div>

        <h2>Întrebări frecvente</h2>
        <div class="faq-list">
${faqHtml}
        </div>

        <div class="article-category-nav">
          <p>Cauți și alte produse testate și recomandate pentru rutina ta zilnică?</p>
          <a href="${escapeHtml(categoryHref)}" class="guide-link">Vezi toate produsele din această categorie &rarr;</a>
        </div>
      </article>`;

    const productSchema = {
      "@type": "Product",
      name: prodName,
      description: art.meta_description,
      review: {
        "@type": "Review",
        author: {
          "@type": isOrg ? "Organization" : "Person",
          name: autor,
        },
        datePublished: dataPub,
        dateModified: dataMod,
        reviewRating: {
          "@type": "Rating",
          ratingValue: art.rating || "4.8",
          bestRating: "5",
        },
        reviewBody: art.verdict || art.meta_description,
      },
    };
    if (imgUrl) {
      productSchema.image = `${DOMAIN}/${imgUrl.replace(/^\/+/, "")}`;
    }

    const graph = [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Acasă",
            item: `${DOMAIN}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Recomandări de top",
            item: `${DOMAIN}/recomandari`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: prodName,
            item: `${DOMAIN}/${art.slug}`,
          },
        ],
      },
      productSchema,
    ];

    if (art.faq && art.faq.length) {
      graph.push({
        "@type": "FAQPage",
        mainEntity: art.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      });
    }

    const html = renderLayout({
      title: art.titlu,
      metaDescription: art.meta_description,
      canonicalPath: `/${art.slug}`,
      breadcrumbHtml: `<a href="index.html">Acasă</a> / <a href="recomandari.html">Recomandări de top</a> / ${escapeHtml(prodName)}`,
      h1: art.titlu,
      lead: art.meta_description,
      metaLineHtml,
      contentHtml,
      jsonLdObj: { "@context": "https://schema.org", "@graph": graph },
    });

    fs.writeFileSync(path.join(__dirname, `${art.slug}.html`), html, "utf-8");
    sitemapUrls.push({
      loc: `${DOMAIN}/${art.slug}`,
      lastmod: dataMod,
      changefreq: "monthly",
      priority: "0.8",
    });
  });

  // 3. Adaugă paginile statice fixe în sitemap.xml
  sitemapUrls.push(
    {
      loc: `${DOMAIN}/ghiduri-comparatii`,
      lastmod: TODAY,
      changefreq: "weekly",
      priority: "0.9",
    },
    {
      loc: `${DOMAIN}/politica-confidentialitate`,
      lastmod: TODAY,
      changefreq: "yearly",
      priority: "0.3",
    },
    {
      loc: `${DOMAIN}/politica-cookies`,
      lastmod: TODAY,
      changefreq: "yearly",
      priority: "0.3",
    },
  );

  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapUrls.map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
    ),
    "</urlset>\n",
  ].join("\n");

  fs.writeFileSync(path.join(__dirname, "sitemap.xml"), sitemapXml, "utf-8");
  console.log(
    `Build finalizat cu succes: ${CATEGORY_PAGES.length} pagini de categorii, ${articole.length} articole SEO si sitemap.xml (${sitemapUrls.length} URL-uri).`,
  );
}

build();
