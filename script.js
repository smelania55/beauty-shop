// Încarcă un fișier HTML extern într-un element țintă
async function loadComponent(elementId, filePath) {
  const container = document.getElementById(elementId);
  if (!container) return;

  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`Eroare la încărcarea ${filePath}: ${response.status}`);
    }
    const html = await response.text();
    container.innerHTML = html;
  } catch (error) {
    console.error(error);
  }
}

// Inițializează funcționalitățile meniului după ce header.html a fost încărcat
function initNavigation() {
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isActive = navMenu.classList.toggle('active');
      mobileToggle.textContent = isActive ? '✕' : '☰';
      mobileToggle.setAttribute('aria-expanded', isActive);
    });
  }

  // Deschidere submeniuri la clic pe mobil
  const dropdownItems = document.querySelectorAll('.has-dropdown');
  dropdownItems.forEach(item => {
    const link = item.querySelector('.nav-link');
    if (link) {
      link.addEventListener('click', (e) => {
        if (window.innerWidth <= 900) {
          e.preventDefault();
          item.classList.toggle('open');
        }
      });
    }
  });

  // Marchează pagina activă în meniu
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .dropdown-link').forEach(link => {
    if (link.getAttribute('href') === currentPage) {
      link.style.color = 'var(--accent)';
      link.style.fontWeight = '700';
    }
  });
}

// Actualizează anul curent în footer
function initFooter() {
  const yearSpan = document.getElementById('currentYear');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
}

// Pornire la încărcarea paginii
document.addEventListener('DOMContentLoaded', async () => {
  await loadComponent('header-placeholder', 'header.html');
  initNavigation();

  await loadComponent('footer-placeholder', 'footer.html');
  initFooter();
});
