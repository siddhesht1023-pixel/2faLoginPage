/**
 * AuthFlow — Sign-Up Page
 */

'use strict';

(function () {
  const { Validators, setFieldState, showAlert, hideAlert, setButtonLoading, initPasswordToggle, delay } = window.AuthFlow;

  const form       = document.getElementById('signupForm');
  const nameEl     = document.getElementById('fullName');
  const emailEl    = document.getElementById('email');
  const pwdEl      = document.getElementById('password');
  const confirmEl  = document.getElementById('confirmPassword');
  const termsEl    = document.getElementById('terms');
  const nameErr    = document.getElementById('fullName-error');
  const emailErr   = document.getElementById('signup-email-error');
  const pwdErr     = document.getElementById('signup-password-error');
  const confirmErr = document.getElementById('confirm-password-error');
  const termsErr   = document.getElementById('terms-error');
  const alertEl    = document.getElementById('signupAlert');
  const signupBtn  = document.getElementById('signupBtn');

  initPasswordToggle(document.getElementById('togglePwd'),        pwdEl);
  initPasswordToggle(document.getElementById('toggleConfirmPwd'), confirmEl);

  document.getElementById('googleBtn')?.addEventListener('click', () => {
    showAlert(alertEl, 'Google sign-up is not configured in this demo.', 'info');
  });
  document.getElementById('githubBtn')?.addEventListener('click', () => {
    showAlert(alertEl, 'GitHub sign-up is not configured in this demo.', 'info');
  });

  // Password strength
  pwdEl.addEventListener('input', () => {
    updateStrength(pwdEl.value);
    if (pwdEl.classList.contains('input-error')) validatePassword();
    if (confirmEl.value) validateConfirm();
    hideAlert(alertEl);
  });

  function updateStrength(pwd) {
    const rules = {
      length:  pwd.length >= 8,
      upper:   /[A-Z]/.test(pwd),
      number:  /[0-9]/.test(pwd),
      special: /[^A-Za-z0-9]/.test(pwd),
    };
    const passed = Object.values(rules).filter(Boolean).length;

    Object.entries(rules).forEach(([key, ok]) => {
      const li = document.getElementById(`rule-${key}`);
      if (!li) return;
      li.classList.toggle('rule-passed', ok);
      const pending = li.querySelector('.rule-pending');
      const pass    = li.querySelector('.rule-pass');
      if (pending) pending.style.display = ok ? 'none' : '';
      if (pass)    pass.style.display    = ok ? ''     : 'none';
    });

    const bars   = ['bar1','bar2','bar3','bar4'].map(id => document.getElementById(id));
    const levels = { 0: null, 1: 'weak', 2: 'fair', 3: 'good', 4: 'strong' };
    const labels = { 0: '', 1: 'Weak', 2: 'Fair', 3: 'Good', 4: 'Strong' };
    const level  = levels[passed] || null;

    bars.forEach((bar, i) => {
      bar.className = 'strength-bar';
      if (i < passed && level) bar.classList.add(`active-${level}`);
    });

    const labelEl = document.getElementById('strengthLabel');
    const descEl  = document.getElementById('password-strength-desc');
    if (labelEl) { labelEl.className = `strength-label${level ? ` ${level}` : ''}`; labelEl.textContent = pwd.length > 0 ? labels[passed] : ''; }
    if (descEl)  { descEl.textContent = pwd.length > 0 ? `Password strength: ${labels[passed]}` : ''; }
  }

  nameEl.addEventListener('blur',    validateName);
  emailEl.addEventListener('blur',   validateEmail);
  pwdEl.addEventListener('blur',     validatePassword);
  confirmEl.addEventListener('blur', validateConfirm);

  nameEl.addEventListener('input',    () => { if (nameEl.classList.contains('input-error'))    validateName();    hideAlert(alertEl); });
  emailEl.addEventListener('input',   () => { if (emailEl.classList.contains('input-error'))   validateEmail();   hideAlert(alertEl); });
  confirmEl.addEventListener('input', () => { if (confirmEl.classList.contains('input-error')) validateConfirm(); hideAlert(alertEl); });

  function validateName() {
    if (!Validators.required(nameEl.value))            { setFieldState(nameEl, nameErr, 'Full name is required.'); return false; }
    if (!Validators.minLength(nameEl.value.trim(), 2)) { setFieldState(nameEl, nameErr, 'Please enter your full name.'); return false; }
    setFieldState(nameEl, nameErr, null); return true;
  }
  function validateEmail() {
    if (!Validators.required(emailEl.value)) { setFieldState(emailEl, emailErr, 'Email is required.'); return false; }
    if (!Validators.email(emailEl.value))    { setFieldState(emailEl, emailErr, 'Please enter a valid email address.'); return false; }
    setFieldState(emailEl, emailErr, null); return true;
  }
  function validatePassword() {
    if (!Validators.required(pwdEl.value))          { setFieldState(pwdEl, pwdErr, 'Password is required.'); return false; }
    if (!Validators.minLength(pwdEl.value, 8))      { setFieldState(pwdEl, pwdErr, 'Password must be at least 8 characters.'); return false; }
    setFieldState(pwdEl, pwdErr, null); return true;
  }
  function validateConfirm() {
    if (!Validators.required(confirmEl.value))                  { setFieldState(confirmEl, confirmErr, 'Please confirm your password.'); return false; }
    if (!Validators.matches(pwdEl.value, confirmEl.value))      { setFieldState(confirmEl, confirmErr, 'Passwords do not match.'); return false; }
    setFieldState(confirmEl, confirmErr, null); return true;
  }
  function validateTerms() {
    if (!termsEl.checked) { termsErr.textContent = 'You must accept the Terms of Service to continue.'; return false; }
    termsErr.textContent = ''; return true;
  }

  function generateOTP() {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return String(arr[0] % 1000000).padStart(6, '0');
  }

  async function sendOTP(toEmail, otp) {
    const cfg = window.EMAILJS_CONFIG;
    console.log('[AuthFlow Signup] Sending OTP to:', toEmail, '| OTP:', otp);
    const result = await emailjs.send(cfg.SERVICE_ID, cfg.TEMPLATE_ID, {
      email:    toEmail,
      otp_code: otp,
    });
    console.log('[AuthFlow Signup] Result:', result.status, result.text);
    return result;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(alertEl);

    const ok = [validateName(), validateEmail(), validatePassword(), validateConfirm(), validateTerms()].every(Boolean);
    if (!ok) return;

    setButtonLoading(signupBtn, true);
    showAlert(alertEl, '⏳ Creating account and sending verification code...', 'info');

    try {
      const otp = generateOTP();
      await sendOTP(emailEl.value.trim(), otp);

      sessionStorage.setItem('authflow_otp',    otp);
      sessionStorage.setItem('authflow_email',  emailEl.value.trim());
      sessionStorage.setItem('authflow_otp_ts', Date.now().toString());

      showAlert(alertEl, '✅ Account created! Verification code sent — redirecting...', 'success');
      await delay(1200);
      window.location.href = '2fa.html';

    } catch (err) {
      console.error('[AuthFlow Signup] Error:', err);
      let msg = 'Could not send verification code. ';
      if (err.status === 400) msg += 'Template mismatch (status 400).';
      else if (err.status === 401) msg += 'Invalid Public Key (status 401).';
      else if (err.status === 404) msg += 'Service or Template ID not found (status 404).';
      else if (err.text) msg += err.text;
      else msg += 'Check console (F12) for details.';
      showAlert(alertEl, msg, 'error');
      setButtonLoading(signupBtn, false);
    }
  });

  document.querySelector('.auth-form-wrapper')?.classList.add('animate-fade-in');
})();
