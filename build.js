const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const { marked } = require("marked");

const DOMAIN = "https://www.beauty-shop.info";

// Data curentă în fusul orar al României (YYYY-MM-DD)
function getTodayRo() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Bucharest",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year").value;
  const m = parts.find((p) => p.type === "month").value;
  const d = parts.find((p) => p.type === "day").value;
  return `${y}-${m}-${d}`;
}

const TODAY = getTodayRo();

// Încarcă articolele de blog în format .md din data/blog-md/
function loadMarkdownBlogPosts(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  const files = fs.readdirSync(dirPath).filter((f) => f.endsWith(".md"));

  return files.map((file) => {
    const raw = fs.readFileSync(path.join(dirPath, file), "utf-8");
    const { data, content } = matter(raw);
    const slug = data.slug || file.replace(/\.md$/, "");

    return {
      slug,
      titlu: data.titlu || data.title || slug,
      meta_description: data.meta_description || data.description || "",
      rezumat: data.rezumat || data.meta_description || data.description || "",
      categorie_blog: data.categorie_blog || "Ghid & Sfaturi",
      autor: data.autor || "Echipa Beauty-Shop",
      data_publicare: data.data_publicare || TODAY,
      data_modificarii: data.data_modificarii || data.data_publicare || TODAY,
      video_url: data.video_url || "",
      imagine: data.imagine || {
        url: data.imagine_url || "",
        alt: data.imagine_alt || data.titlu || slug,
        title: data.imagine_title || data.titlu || slug,
      },
      intro: data.intro || "",
      continut_html: marked.parse(content),
      faq: data.faq || [],
    };
  });
}

// Încarcă recenziile de produse în format .md din data/articole-md/
function loadMarkdownArticles(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  const files = fs.readdirSync(dirPath).filter((f) => f.endsWith(".md"));

  return files.map((file) => {
    const raw = fs.readFileSync(path.join(dirPath, file), "utf-8");
    const { data, content } = matter(raw);
    const slug = data.slug || file.replace(/\.md$/, "");

    return {
      slug,
      produs_id: data.produs_id !== undefined ? String(data.produs_id) : "",
      titlu: data.titlu || data.title || slug,
      meta_description: data.meta_description || data.description || "",
      autor: data.autor || "Echipa Beauty-Shop",
      data_publicare: data.data_publicare || TODAY,
      data_actualizare: data.data_actualizare || data.data_publicare || TODAY,
      rating: data.rating || "4.8",
      video_url: data.video_url || "",
      link_afiliat: data.link_afiliat || "",
      link_categorie_afiliat: data.link_categorie_afiliat || "",
      text_buton_categorie:
        data.text_buton_categorie || "Vezi toată gama în magazin",
      imagine: data.imagine || {
        url: data.imagine_url || "",
        alt: data.imagine_alt || data.titlu || slug,
        title: data.imagine_title || data.titlu || slug,
      },
      intro: data.intro || "",
      continut_html: marked.parse(content),
      pro: data.pro || [],
      contra: data.contra || [],
      verdict: data.verdict || "",
      faq: data.faq || [],
    };
  });
}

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

  const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,})/);
  if (shortsMatch) {
    const id = shortsMatch[1];
    return `<div class="article-video-wrap" style="max-width: 360px; margin: 28px auto; aspect-ratio: 9 / 16; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.08);">
          <iframe src="https://www.youtube-nocookie.com/embed/${escapeHtml(id)}" title="${escapeHtml(title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="width: 100%; height: 100%; border: 0;"></iframe>
        </div>`;
  }

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/,
  );
  if (ytMatch) {
    const id = ytMatch[1];
    return `<div class="article-video-wrap" style="margin: 28px 0; aspect-ratio: 16 / 9; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.08);">
          <iframe src="https://www.youtube-nocookie.com/embed/${escapeHtml(id)}" title="${escapeHtml(title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="width: 100%; height: 100%; border: 0;"></iframe>
        </div>`;
  }

  return `<div class="article-video-wrap" style="margin: 28px 0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.08);">
        <video src="${escapeHtml(url)}" controls playsinline preload="metadata" style="width: 100%; display: block; max-height: 540px; background: #000;"></video>
      </div>`;
}

// Sortează produsele descrescător după data publicării articolului (cele mai noi primele; cele fără articol la final)
function sortProductsByDateDesc(productsList, articlesBySlug) {
  return [...productsList].sort((a, b) => {
    const artA = a.articol_slug && articlesBySlug[a.articol_slug];
    const artB = b.articol_slug && articlesBySlug[b.articol_slug];

    const dateA = artA ? artA.data_publicare || "1970-01-01" : "1970-01-01";
    const dateB = artB ? artB.data_publicare || "1970-01-01" : "1970-01-01";

    if (dateB !== dateA) {
      return dateB.localeCompare(dateA);
    }
    return 0;
  });
}

function renderProductCard(prod, articlesBySlug) {
  const art = prod.articol_slug && articlesBySlug[prod.articol_slug];
  const hasArticle = Boolean(art);
  const articleHref = hasArticle ? `${prod.articol_slug}.html` : "";

  const imgHtml = prod.imagine_url
    ? `<div class="product-img-wrap"><img src="${escapeHtml(prod.imagine_url)}" alt="${escapeHtml(prod.imagine_alt || prod.nume)}" title="${escapeHtml(prod.imagine_title || prod.nume)}" loading="lazy"></div>`
    : "";

  const titleHtml = hasArticle
    ? `<h3><a href="${articleHref}" class="product-title-link">${escapeHtml(prod.nume)}</a></h3>`
    : `<h3>${escapeHtml(prod.nume)}</h3>`;

  // Blocul cu autorul, data publicării și data modificării (exact ca pe blog)
  let metaHtml = "";
  if (hasArticle) {
    const autor = art.autor || "Echipa Beauty-Shop";
    const dataPub = art.data_publicare || TODAY;
    const dataMod = art.data_actualizare || dataPub;
    metaHtml = `<p style="font-size: 0.82rem; color: #666; margin-top: 10px;">
              De <strong>${escapeHtml(autor)}</strong><br>
              Publicat: ${formatDateRo(dataPub)} • Actualizat: ${formatDateRo(dataMod)}
            </p>`;
  }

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
            ${metaHtml}
          </div>
          ${actionsHtml}
        </article>`;
}

function renderBlogCard(post) {
  const href = `${post.slug}.html`;
  const imgUrl = (post.imagine && post.imagine.url) || "";
  const imgAlt = (post.imagine && post.imagine.alt) || post.titlu;
  const imgTitle = (post.imagine && post.imagine.title) || post.titlu;
  const autor = post.autor || "Echipa Beauty-Shop";
  const dataPub = post.data_publicare || TODAY;
  const dataMod = post.data_modificarii || dataPub;

  const imgHtml = imgUrl
    ? `<div class="product-img-wrap"><a href="${href}"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(imgAlt)}" title="${escapeHtml(imgTitle)}" loading="lazy"></a></div>`
    : "";

  return `        <article class="product-card">
          <div>
            ${imgHtml}
            <span class="product-tag">${escapeHtml(post.categorie_blog || "Ghid & Sfaturi")}</span>
            <h3><a href="${href}" class="product-title-link">${escapeHtml(post.titlu)}</a></h3>
            <p class="product-desc">${escapeHtml(post.rezumat || post.meta_description || "")}</p>
            <p style="font-size: 0.82rem; color: #666; margin-top: 10px;">
              De <strong>${escapeHtml(autor)}</strong><br>
              Publicat: ${formatDateRo(dataPub)} • Actualizat: ${formatDateRo(dataMod)}
            </p>
          </div>
          <div class="product-actions">
            <a href="${href}" class="guide-link" style="text-align: center; font-size: 0.92rem;">Citește articolul complet &rarr;</a>
          </div>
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
<!-- Bara Social Media (Sticky pe mobil, laterală pe desktop) -->
<div class="social-sticky-bar" aria-label="Rețele sociale">
  <a href="https://www.facebook.com/" target="_blank" rel="noopener" class="social-icon fb" aria-label="Facebook">
    <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/></svg>
  </a>
  <a href="https://www.instagram.com/" target="_blank" rel="noopener" class="social-icon ig" aria-label="Instagram">
    <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>
  </a>
  <a href="https://ro.pinterest.com/" target="_blank" rel="noopener" class="social-icon pin" aria-label="Pinterest">
    <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><path d="M9.04 21.54c.96.29 1.93.46 2.96.46a10 10 0 0 0 10-10A10 10 0 0 0 12 2 10 10 0 0 0 2 12c0 4.25 2.67 7.9 6.44 9.34-.09-.78-.18-2.07 0-2.96l1.15-4.94s-.29-.58-.29-1.5c0-1.38.86-2.41 1.84-2.41.86 0 1.26.63 1.26 1.44 0 .86-.57 2.09-.86 3.27-.17.98.52 1.84 1.52 1.84 1.78 0 3.16-1.9 3.16-4.58 0-2.4-1.72-4.04-4.19-4.04-2.82 0-4.48 2.1-4.48 4.31 0 .86.28 1.73.74 2.3.09.06.09.14.06.29l-.29 1.09c0 .17-.11.23-.28.11-1.28-.56-2.02-2.38-2.02-3.85 0-3.16 2.24-6.03 6.56-6.03 3.44 0 6.12 2.47 6.12 5.75 0 3.44-2.13 6.2-5.18 6.2-.97 0-1.92-.52-2.26-1.13l-.67 2.37c-.23.86-.86 2.01-1.29 2.7v-.03z"/></svg>
  </a>
  <a href="https://whatsapp.com/" target="_blank" rel="noopener" class="social-icon wa" aria-label="WhatsApp">
    <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.64-.61-2.89-1.25-4.78-4.17-4.92-4.36-.15-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.59-.36.78-.36.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.07.17-.19.73-.85.93-1.14.2-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.15.49.22.56.34.07.12.07.7-.17 1.38z"/></svg>
  </a>
</div>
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
      {
        href: "cosmetice-coreene.html",
        icon: "🌸",
        title: "Cosmetice coreene (K-Beauty)",
        desc: "Esențe cu mucină de melc, SPF coreean, centella și rutine K-Beauty.",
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
    file: "cosmetice-coreene.html",
    cleanPath: "/cosmetice-coreene",
    parent: {
      name: "Îngrijirea tenului",
      href: "ingrijirea-tenului.html",
      cleanPath: "/ingrijirea-tenului",
    },
    name: "Cosmetice coreene (K-Beauty)",
    title: "Cosmetice Coreene (K-Beauty) – Top Produse și Rutine",
    metaDesc:
      "Descoperă cele mai bune cosmetice coreene (K-Beauty): creme cu SPF 50+, esențe cu mucină de melc, centella și seruri pentru ten sensibil și luminos.",
    lead: "Cele mai apreciate produse de îngrijire din Coreea de Sud: formule blânde, texturi lejere și ingrediente inovatoare pentru un ten hidratat și luminos.",
    filter: (p) =>
      p.subcategorie === "cosmetice-coreene" ||
      (p.tag || "").toLowerCase().includes("k-beauty"),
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

  // Încarcă recenziile atât din data/articole.json, cât și din data/articole-md/
  const articoleFilePath = path.join(__dirname, "data", "articole.json");
  let jsonArticole = [];
  if (fs.existsSync(articoleFilePath)) {
    jsonArticole = JSON.parse(fs.readFileSync(articoleFilePath, "utf-8"));
  }
  const mdArticole = loadMarkdownArticles(
    path.join(__dirname, "data", "articole-md"),
  );
  const allArticole = [...jsonArticole, ...mdArticole];

  // Filtrare programare și pentru recenziile de produse
  const articole = allArticole.filter((a) => {
    const pubDate = a.data_publicare || TODAY;
    return pubDate <= TODAY;
  });

  // Încarcă articolele de blog atât din data/blog.json, cât și din data/blog-md/
  const blogFilePath = path.join(__dirname, "data", "blog.json");
  let jsonBlogPosts = [];
  if (fs.existsSync(blogFilePath)) {
    jsonBlogPosts = JSON.parse(fs.readFileSync(blogFilePath, "utf-8"));
  }
  const mdBlogPosts = loadMarkdownBlogPosts(
    path.join(__dirname, "data", "blog-md"),
  );
  const allBlogPosts = [...jsonBlogPosts, ...mdBlogPosts];

  // Filtrare programare pentru articolele de blog (se publică doar cele cu data_publicare <= azi)
  const publishedBlogPosts = allBlogPosts
    .filter((post) => {
      const pubDate = post.data_publicare || TODAY;
      if (pubDate > TODAY) {
        console.log(
          `⏳ Programat pentru ${pubDate} (încă nepublicat): ${post.titlu}`,
        );
        return false;
      }
      return true;
    })
    .sort((a, b) =>
      (b.data_publicare || "").localeCompare(a.data_publicare || ""),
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
    // Sortează produsele descrescător după data publicării articolului (cele mai noi primele)
    let matched = sortProductsByDateDesc(
      produse.filter(cfg.filter),
      articlesBySlug,
    );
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

  // 2. Generează toate articolele de recenzii din data/articole.json + data/articole-md/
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

    const metaLineHtml = `<div class="article-meta-bar">De <strong>${escapeHtml(autor)}</strong> • Publicat: <time datetime="${escapeHtml(dataPub)}">${formatDateRo(dataPub)}</time> • Modificat: <time datetime="${escapeHtml(dataMod)}">${formatDateRo(dataMod)}</time></div>`;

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

  // 3. Generează pagina blog.html și articolele de blog publicate din data/blog.json + data/blog-md/
  const blogGridHtml = publishedBlogPosts.length
    ? '      <div class="products-grid">\n' +
      publishedBlogPosts.map((post) => renderBlogCard(post)).join("\n") +
      "\n      </div>"
    : '      <div class="info-banner"><p>Articolele noi sunt în curs de pregătire. Revino în curând!</p></div>';

  const blogHubJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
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
            name: "Blog",
            item: `${DOMAIN}/blog`,
          },
        ],
      },
      {
        "@type": "Blog",
        name: "Blog Beauty-Shop – Ghiduri și Sfaturi de Îngrijire",
        description:
          "Articole practice, rutine de îngrijire a tenului, ghiduri despre retinol, protecție solară, parfumuri persistente și îngrijirea părului.",
        url: `${DOMAIN}/blog`,
      },
    ],
  };

  const blogHubHtml = renderLayout({
    title: "Blog – Ghiduri Practice de Îngrijire, Machiaj și Parfumuri",
    metaDescription:
      "Citește ghidurile și articolele de pe blogul Beauty-Shop: rutine de îngrijire a tenului, aplicarea retinolului, protecție SPF și sfaturi pentru parfumuri persistente.",
    canonicalPath: "/blog",
    breadcrumbHtml: '<a href="index.html">Acasă</a> / Blog',
    h1: "Blog – Ghiduri și sfaturi practice",
    lead: "Articole documentate despre rutine eficiente de îngrijire a tenului, ingrediente active, îngrijirea părului și alegerea parfumurilor potrivite.",
    contentHtml: blogGridHtml,
    jsonLdObj: blogHubJsonLd,
  });

  fs.writeFileSync(path.join(__dirname, "blog.html"), blogHubHtml, "utf-8");
  sitemapUrls.push({
    loc: `${DOMAIN}/blog`,
    lastmod: TODAY,
    changefreq: "daily",
    priority: "0.9",
  });

  publishedBlogPosts.forEach((post) => {
    const imgUrl = (post.imagine && post.imagine.url) || "";
    const imgAlt = (post.imagine && post.imagine.alt) || post.titlu;
    const imgTitle = (post.imagine && post.imagine.title) || post.titlu;
    const autor = post.autor || "Echipa Beauty-Shop";
    const dataPub = post.data_publicare || TODAY;
    const dataMod = post.data_modificarii || dataPub;

    const isOrg =
      autor.toLowerCase().includes("beauty-shop") ||
      autor.toLowerCase().includes("echipa");

    const metaLineHtml = `<div class="article-meta-bar">De <strong>${escapeHtml(autor)}</strong> • Publicat: <time datetime="${escapeHtml(dataPub)}">${formatDateRo(dataPub)}</time> • Modificat: <time datetime="${escapeHtml(dataMod)}">${formatDateRo(dataMod)}</time></div>`;

    const mainImageHtml = imgUrl
      ? `<figure class="article-hero-figure"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(imgAlt)}" title="${escapeHtml(imgTitle)}" loading="eager"></figure>`
      : "";

    const videoHtml = renderVideoHtml(post.video_url, post.titlu);

    const faqSectionHtml =
      post.faq && post.faq.length
        ? `\n        <h2>Întrebări frecvente</h2>\n        <div class="faq-list">\n` +
          post.faq
            .map(
              (f) => `          <div class="faq-item">
            <h3>${escapeHtml(f.q)}</h3>
            <p>${escapeHtml(f.a)}</p>
          </div>`,
            )
            .join("\n") +
          "\n        </div>"
        : "";

    const postContentHtml = `      <article class="seo-article">
        ${mainImageHtml}
        <div class="article-intro">
          ${post.intro || ""}
        </div>

        ${videoHtml}

        ${post.continut_html || ""}
        ${faqSectionHtml}

        <div class="article-category-nav">
          <p>Descoperă și alte ghiduri practice sau selecția noastră completă de produse testate:</p>
          <a href="blog.html" class="guide-link">&larr; Înapoi la toate articolele din Blog</a>
        </div>
      </article>`;

    const blogPostingSchema = {
      "@type": "BlogPosting",
      headline: post.titlu,
      description: post.meta_description,
      datePublished: dataPub,
      dateModified: dataMod,
      author: {
        "@type": isOrg ? "Organization" : "Person",
        name: autor,
      },
      publisher: {
        "@type": "Organization",
        name: "Beauty-Shop",
        url: DOMAIN,
      },
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `${DOMAIN}/${post.slug}`,
      },
    };
    if (imgUrl) {
      blogPostingSchema.image = `${DOMAIN}/${imgUrl.replace(/^\/+/, "")}`;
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
            name: "Blog",
            item: `${DOMAIN}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: post.titlu,
            item: `${DOMAIN}/${post.slug}`,
          },
        ],
      },
      blogPostingSchema,
    ];

    if (post.faq && post.faq.length) {
      graph.push({
        "@type": "FAQPage",
        mainEntity: post.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      });
    }

    const postHtml = renderLayout({
      title: post.titlu,
      metaDescription: post.meta_description,
      canonicalPath: `/${post.slug}`,
      breadcrumbHtml: `<a href="index.html">Acasă</a> / <a href="blog.html">Blog</a> / ${escapeHtml(post.titlu)}`,
      h1: post.titlu,
      lead: post.meta_description,
      metaLineHtml,
      contentHtml: postContentHtml,
      jsonLdObj: { "@context": "https://schema.org", "@graph": graph },
    });

    fs.writeFileSync(
      path.join(__dirname, `${post.slug}.html`),
      postHtml,
      "utf-8",
    );
    sitemapUrls.push({
      loc: `${DOMAIN}/${post.slug}`,
      lastmod: dataMod,
      changefreq: "monthly",
      priority: "0.8",
    });
  });

  // 4. Adaugă paginile statice fixe în sitemap.xml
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
    `Build finalizat (${TODAY}): ${CATEGORY_PAGES.length} categorii, ${articole.length} recenzii (${mdArticole.length} din .md), ${publishedBlogPosts.length} articole blog publicate (${mdBlogPosts.length} din .md, ${allBlogPosts.length - publishedBlogPosts.length} programate) și sitemap.xml (${sitemapUrls.length} URL-uri).`,
  );
}

build();
