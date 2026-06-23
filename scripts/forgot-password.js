/**
 * AuthFlow — Forgot Password Page
 */

'use strict';

(function () {
  const { Validators, setFieldState, setButtonLoading, delay } = window.AuthFlow;

  const form       = document.getElementById('forgotForm');
  const emailEl    = document.getElementById('resetEmail');
  const emailErr   = document.getElementById('reset-email-error');
  const resetBtn   = document.getElementById('resetBtn');
  const step1      = document.getElementById('step-email');
  const step2      = document.getElementById('step-success');
  const sentToEl   = document.getElementById('sentToEmail');
  const resendBtn  = document.getElementById('resendResetBtn');

  emailEl.addEventListener('blur', validateEmail);
  emailEl.addEventListener('input', () => {
    if (emailEl.classList.contains('input-error')) validateEmail();
  });

  function validateEmail() {
    if (!Validators.required(emailEl.value)) { setFieldState(emailEl, emailErr, 'Email is required.'); return false; }
    if (!Validators.email(emailEl.value)) { setFieldState(emailEl, emailErr, 'Please enter a valid email address.'); return false; }
    setFieldState(emailEl, emailErr, null); return true;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateEmail()) return;

    setButtonLoading(resetBtn, true);
    await delay(1400);
    setButtonLoading(resetBtn, false);

    if (sentToEl) sentToEl.textContent = emailEl.value.trim();
    step1.style.display = 'none';
    step2.style.display = '';
    step2.classList.add('animate-fade-in');
  });

  resendBtn?.addEventListener('click', async () => {
    resendBtn.textContent = 'Sending…';
    resendBtn.disabled = true;
    await delay(800);
    resendBtn.textContent = 'email resent';
    setTimeout(() => {
      resendBtn.textContent = 'resend the email';
      resendBtn.disabled = false;
    }, 3000);
  });

  document.querySelector('.auth-card')?.classList.add('animate-fade-in');
})();
