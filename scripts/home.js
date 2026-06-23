/**
 * AuthFlow — Home / Dashboard Page
 */

'use strict';

(function () {
  const { animateCounter, initScrollAnimations } = window.AuthFlow;

  // ── Profile Dropdown ─────────────────────────────────────────────────
  const profileBtn  = document.getElementById('profileBtn');
  const profileMenu = document.getElementById('profileMenu');

  function openMenu() {
    profileMenu.style.display = 'block';
    profileBtn.setAttribute('aria-expanded', 'true');
    // Focus first item
    const first = profileMenu.querySelector('[role="menuitem"]');
    first?.focus();
  }

  function closeMenu() {
    profileMenu.style.display = 'none';
    profileBtn.setAttribute('aria-expanded', 'false');
  }

  profileBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    profileMenu.style.display === 'none' ? openMenu() : closeMenu();
  });

  // Keyboard nav in dropdown
  profileMenu?.addEventListener('keydown', (e) => {
    const items = Array.from(profileMenu.querySelectorAll('[role="menuitem"]'));
    const cur   = document.activeElement;
    const idx   = items.indexOf(cur);

    if (e.key === 'ArrowDown') { e.preventDefault(); items[(idx + 1) % items.length]?.focus(); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); items[(idx - 1 + items.length) % items.length]?.focus(); }
    if (e.key === 'Escape')    { closeMenu(); profileBtn?.focus(); }
    if (e.key === 'Tab')       { closeMenu(); }
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!document.getElementById('profileDropdown')?.contains(e.target)) closeMenu();
  });

  // ── Mobile Nav Toggle ────────────────────────────────────────────────
  const menuToggle = document.getElementById('menuToggle');
  const navCenter  = document.querySelector('.navbar-center');

  menuToggle?.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));

    if (!expanded) {
      // Create mobile nav if it doesn't exist
      let mobileNav = document.getElementById('mobileNav');
      if (!mobileNav) {
        mobileNav = document.createElement('nav');
        mobileNav.id = 'mobileNav';
        mobileNav.className = 'mobile-nav';
        mobileNav.innerHTML = navCenter?.innerHTML || '';
        document.querySelector('.navbar-container')?.after(mobileNav);
      }
      mobileNav.style.display = 'flex';
    } else {
      const mobileNav = document.getElementById('mobileNav');
      if (mobileNav) mobileNav.style.display = 'none';
    }
  });

  // ── Stat Counter Animations ──────────────────────────────────────────
  const statEls = document.querySelectorAll('.stat-value[data-count]');

  const counterObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const target = parseFloat(el.dataset.count);
        const isFloat = el.classList.contains('stat-value--pct');
        animateCounter(el, target, 1400, isFloat);
        counterObs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statEls.forEach(el => counterObs.observe(el));

  // ── Scroll animations ─────────────────────────────────────────────────
  initScrollAnimations();

  // ── Inject mobile nav styles ─────────────────────────────────────────
  const mobileNavStyle = document.createElement('style');
  mobileNavStyle.textContent = `
    .mobile-nav {
      display: none; flex-direction: column;
      background: white; border-bottom: 1px solid var(--gray-200);
      padding: var(--space-3) var(--space-6);
      gap: var(--space-1);
    }
    .mobile-nav .nav-link { border-radius: var(--radius-md); }
    @media (min-width: 769px) { .mobile-nav { display: none !important; } }
  `;
  document.head.appendChild(mobileNavStyle);

  // ── Time-based greeting ───────────────────────────────────────────────
  const heading = document.getElementById('hero-heading');
  if (heading) {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    heading.textContent = `${greeting}, Jane 👋`;
  }
})();
