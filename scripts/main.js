/**
 * AuthFlow — Shared Utilities
 */

'use strict';

// ── Validation helpers ──────────────────────────────────────────────────
const Validators = {
  email(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); },
  required(v) { return v.trim().length > 0; },
  minLength(v, n) { return v.length >= n; },
  matches(a, b) { return a === b; },
};

// ── Field validation & UI feedback ─────────────────────────────────────
function setFieldState(inputEl, errorEl, message) {
  if (message) {
    inputEl.classList.add('input-error');
    inputEl.classList.remove('input-success');
    inputEl.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
  } else {
    inputEl.classList.remove('input-error');
    inputEl.classList.add('input-success');
    inputEl.setAttribute('aria-invalid', 'false');
    errorEl.textContent = '';
  }
}

function clearFieldState(inputEl, errorEl) {
  inputEl.classList.remove('input-error', 'input-success');
  inputEl.removeAttribute('aria-invalid');
  errorEl.textContent = '';
}

// ── Alert display ───────────────────────────────────────────────────────
function showAlert(el, message, type = 'error') {
  el.className = `alert alert-${type}`;
  el.textContent = message;
  el.style.display = 'flex';
  el.setAttribute('aria-live', 'polite');
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideAlert(el) {
  el.style.display = 'none';
  el.textContent = '';
}

// ── Button loading state ────────────────────────────────────────────────
function setButtonLoading(btn, loading) {
  if (loading) {
    btn.classList.add('loading');
    btn.disabled = true;
  } else {
    btn.classList.remove('loading');
    btn.disabled = false;
  }
}

// ── Password toggle ─────────────────────────────────────────────────────
function initPasswordToggle(toggleBtn, inputEl) {
  if (!toggleBtn || !inputEl) return;
  toggleBtn.addEventListener('click', () => {
    const isHidden = inputEl.type === 'password';
    inputEl.type = isHidden ? 'text' : 'password';
    toggleBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    const eyeOpen   = toggleBtn.querySelector('.eye-open');
    const eyeClosed = toggleBtn.querySelector('.eye-closed');
    if (eyeOpen)   eyeOpen.style.display   = isHidden ? 'none' : '';
    if (eyeClosed) eyeClosed.style.display = isHidden ? ''     : 'none';
  });
}

// ── Simulated async delay ───────────────────────────────────────────────
function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── Animate stat counters ───────────────────────────────────────────────
function animateCounter(el, target, duration = 1200, isFloat = false) {
  let start = null;
  const step = (ts) => {
    if (!start) start = ts;
    const progress = Math.min((ts - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
    const value = eased * target;
    el.textContent = isFloat
      ? value.toFixed(1)
      : Math.floor(value).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = isFloat ? target.toFixed(1) : target.toLocaleString();
  };
  requestAnimationFrame(step);
}

// ── Intersection Observer for entrance animations ───────────────────────
function initScrollAnimations() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('animate-slide-up');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.stat-item, .card').forEach(el => obs.observe(el));
}

// ── Export for module usage or global access ────────────────────────────
window.AuthFlow = {
  Validators, setFieldState, clearFieldState,
  showAlert, hideAlert, setButtonLoading,
  initPasswordToggle, delay, animateCounter, initScrollAnimations,
};
