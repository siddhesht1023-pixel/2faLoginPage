/**
 * AuthFlow — 2FA Page
 * Uses a single hidden input + rendered display boxes for reliable digit visibility.
 */

'use strict';

(function () {
  const { showAlert, hideAlert, setButtonLoading, delay } = window.AuthFlow;

  const realInput = document.getElementById('otpRealInput');
  const boxes     = Array.from({ length: 6 }, (_, i) => document.getElementById(`box${i}`));
  const form      = document.getElementById('tfaForm');
  const alertEl   = document.getElementById('tfaAlert');
  const verifyBtn = document.getElementById('verifyBtn');
  const resendBtn = document.getElementById('resendBtn');
  const countdown = document.getElementById('countdown');
  const timerEl   = document.querySelector('.tfa-timer');

  // ── Show masked email ────────────────────────────────────────────────
  const storedEmail = sessionStorage.getItem('authflow_email') || '';
  if (storedEmail) {
    const [user, domain] = storedEmail.split('@');
    const masked = user[0] + '***@' + domain;
    const maskedEl = document.getElementById('maskedEmail');
    if (maskedEl) maskedEl.textContent = masked;
  }

  // ── Render digits into boxes ─────────────────────────────────────────
  function renderBoxes(value, activeIndex, state) {
    boxes.forEach((box, i) => {
      const digit = value[i] || '';
      box.textContent = digit;
      box.className = 'otp-box';

      if (state === 'error')   { box.classList.add('box-error');   return; }
      if (state === 'success') { box.classList.add('box-success'); return; }

      if (digit) {
        box.classList.add('box-filled');
      } else if (i === activeIndex) {
        box.classList.add('box-active', 'box-empty');
      }
    });
  }

  // ── Input handler ────────────────────────────────────────────────────
  realInput.addEventListener('input', () => {
    hideAlert(alertEl);
    // Strip non-digits, cap at 6
    const clean = realInput.value.replace(/\D/g, '').slice(0, 6);
    realInput.value = clean;
    renderBoxes(clean, clean.length, null);

    // Auto-submit when 6 digits entered
    if (clean.length === 6) {
      setTimeout(() => {
        form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }, 80);
    }
  });

  realInput.addEventListener('focus', () => {
    const val = realInput.value;
    renderBoxes(val, val.length, null);
  });

  realInput.addEventListener('blur', () => {
    const val = realInput.value;
    renderBoxes(val, -1, null);
  });

  realInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }
  });

  // Click anywhere on display focuses real input
  document.getElementById('otpDisplay')?.addEventListener('click', () => realInput.focus());

  // Auto-focus on load
  realInput.focus();
  renderBoxes('', 0, null);

  // ── Countdown timer ──────────────────────────────────────────────────
  const TOTAL_SECONDS = 5 * 60;
  const RESEND_AFTER  = 30;
  let remaining = TOTAL_SECONDS;
  let timerInterval;

  function formatTime(s) {
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function startTimer() {
    clearInterval(timerInterval);
    remaining = TOTAL_SECONDS;
    resendBtn.disabled = true;
    timerEl?.classList.remove('timer-warning');

    timerInterval = setInterval(() => {
      remaining--;
      countdown.textContent = formatTime(remaining);
      if (remaining === RESEND_AFTER) resendBtn.disabled = false;
      if (remaining <= 60) timerEl?.classList.add('timer-warning');
      if (remaining <= 0) {
        clearInterval(timerInterval);
        countdown.textContent = '0:00';
        renderBoxes(realInput.value, -1, 'error');
        showAlert(alertEl, 'Your code has expired. Click "Resend code" to get a new one.', 'error');
        verifyBtn.disabled = true;
      }
    }, 1000);
  }

  // ── Form submit ───────────────────────────────────────────────────────
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = realInput.value.replace(/\D/g, '');

    if (code.length < 6) {
      renderBoxes(code, code.length, 'error');
      showAlert(alertEl, 'Please enter all 6 digits.', 'error');
      realInput.focus();
      return;
    }

    hideAlert(alertEl);
    setButtonLoading(verifyBtn, true);
    renderBoxes(code, -1, null);

    await delay(600);
    setButtonLoading(verifyBtn, false);

    const storedOTP = sessionStorage.getItem('authflow_otp');
    const storedTS  = parseInt(sessionStorage.getItem('authflow_otp_ts') || '0', 10);
    const expired   = Date.now() - storedTS > 5 * 60 * 1000;

    if (expired) {
      renderBoxes(code, -1, 'error');
      showAlert(alertEl, 'This code has expired. Please sign in again.', 'error');
      return;
    }

    if (code !== storedOTP) {
      renderBoxes(code, -1, 'error');
      showAlert(alertEl, 'Incorrect code. Please try again.', 'error');
      // Clear after shake animation
      setTimeout(() => {
        realInput.value = '';
        renderBoxes('', 0, null);
        realInput.focus();
      }, 600);
    } else {
      sessionStorage.removeItem('authflow_otp');
      sessionStorage.removeItem('authflow_otp_ts');
      renderBoxes(code, -1, 'success');
      showAlert(alertEl, '✅ Verified! Redirecting to your dashboard…', 'success');
      clearInterval(timerInterval);
      await delay(1000);
      window.location.href = 'home.html';
    }
  });

  // ── Resend ────────────────────────────────────────────────────────────
  resendBtn.addEventListener('click', async () => {
    resendBtn.disabled = true;
    resendBtn.textContent = 'Sending…';
    realInput.value = '';
    renderBoxes('', 0, null);
    verifyBtn.disabled = false;
    hideAlert(alertEl);

    try {
      const email = sessionStorage.getItem('authflow_email');
      if (!email) throw new Error('No email found — please sign in again.');

      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      const newOtp = String(arr[0] % 1000000).padStart(6, '0');

      const cfg = window.EMAILJS_CONFIG;
      await emailjs.send(cfg.SERVICE_ID, cfg.TEMPLATE_ID, {
        email:    email,
        otp_code: newOtp,
      });

      sessionStorage.setItem('authflow_otp',    newOtp);
      sessionStorage.setItem('authflow_otp_ts', Date.now().toString());

      resendBtn.textContent = 'Resend code';
      showAlert(alertEl, 'A new code has been sent to your email.', 'success');
      startTimer();
      realInput.focus();

    } catch (err) {
      console.error('[AuthFlow] Resend failed:', err);
      resendBtn.disabled = false;
      resendBtn.textContent = 'Resend code';
      showAlert(alertEl, 'Failed to resend. Please go back and sign in again.', 'error');
    }
  });

  // ── Init ──────────────────────────────────────────────────────────────
  startTimer();
  document.querySelector('.auth-card')?.classList.add('animate-fade-in');
})();
