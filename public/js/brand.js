// Global brand unifier
(function() {
  const CANONICAL_BRAND = 'KNUST Student Enterprise Hub';

  function updateTitle() {
    if (!document.title) return;
    if (/KNUST.*Enterprise Hub/i.test(document.title)) {
      document.title = document.title.replace(/KNUST.*Enterprise Hub/i, CANONICAL_BRAND);
    }
  }

  function updateNavbarBrand() {
    document.querySelectorAll('.navbar-brand').forEach((el) => {
      const icon = el.querySelector('i');
      el.innerHTML = '';
      if (icon) el.appendChild(icon);
      el.appendChild(document.createTextNode(' ' + CANONICAL_BRAND));
    });
  }

  function replaceBrandTextInFooter() {
    document.querySelectorAll('footer, .footer-knust').forEach((f) => {
      f.innerHTML = f.innerHTML.replace(/KNUST[^<]*Enterprise Hub/gi, CANONICAL_BRAND);
    });
  }

  function updateDataBrand() {
    document.querySelectorAll('[data-brand], .brand-text').forEach((el) => {
      el.textContent = CANONICAL_BRAND;
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateTitle();
    updateNavbarBrand();
    updateDataBrand();
    replaceBrandTextInFooter();
  });

  window.APP_BRAND = CANONICAL_BRAND;
})();


