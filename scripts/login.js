/**
 * AuthFlow — Login Page
 */

'use strict';

(function () {
  const { Validators, setFieldState, showAlert, hideAlert, setButtonLoading, initPasswordToggle, delay } = window.AuthFlow;

  const form     = document.getElementById('loginForm');
  const emailEl  = document.getElementById('email');
  const pwdEl    = document.getElementById('password');
  const emailErr = document.getElementById('email-error');
  const pwdErr   = document.getElementById('password-error');
  const alertEl  = document.getElementById('loginAlert');
  const loginBtn = document.getElementById('loginBtn');

  initPasswordToggle(document.getElementById('togglePwd'), pwdEl);

  document.getElementById('googleBtn')?.addEventListener('click', () => {
    showAlert(alertEl, 'Google sign-in is not configured in this demo.', 'info');
  });
  document.getElementById('githubBtn')?.addEventListener('click', () => {
    showAlert(alertEl, 'GitHub sign-in is not configured in this demo.', 'info');
  });

  emailEl.addEventListener('blur',  validateEmail);
  pwdEl.addEventListener('blur',    validatePassword);
  emailEl.addEventListener('input', () => { if (emailEl.classList.contains('input-error')) validateEmail();    hideAlert(alertEl); });
  pwdEl.addEventListener('input',   () => { if (pwdEl.classList.contains('input-error'))   validatePassword(); hideAlert(alertEl); });

  function validateEmail() {
    if (!Validators.required(emailEl.value)) { setFieldState(emailEl, emailErr, 'Email is required.'); return false; }
    if (!Validators.email(emailEl.value))    { setFieldState(emailEl, emailErr, 'Please enter a valid email address.'); return false; }
    setFieldState(emailEl, emailErr, null); return true;
  }

  function validatePassword() {
    if (!Validators.required(pwdEl.value)) { setFieldState(pwdEl, pwdErr, 'Password is required.'); return false; }
    setFieldState(pwdEl, pwdErr, null); return true;
  }

  function generateOTP() {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return String(arr[0] % 1000000).padStart(6, '0');
  }

  async function sendOTP(toEmail, otp) {
    const cfg = window.EMAILJS_CONFIG;

    // Variables must EXACTLY match what your EmailJS template uses:
    // To Email field:   {{email}}
    // Body:             Hi {{email}}, Your code is: {{otp_code}}
    const templateParams = {
      email:    toEmail,   // → fills {{email}} everywhere in the template
      otp_code: otp,       // → fills {{otp_code}}
    };

    console.log('[AuthFlow] Sending to:', toEmail, '| OTP:', otp);
    const result = await emailjs.send(cfg.SERVICE_ID, cfg.TEMPLATE_ID, templateParams);
    console.log('[AuthFlow] Result:', result.status, result.text);
    return result;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(alertEl);

    if (!validateEmail() | !validatePassword()) return;

    setButtonLoading(loginBtn, true);
    showAlert(alertEl, '⏳ Sending verification code to your email...', 'info');

    try {
      const otp = generateOTP();
      await sendOTP(emailEl.value.trim(), otp);

      sessionStorage.setItem('authflow_otp',    otp);
      sessionStorage.setItem('authflow_email',  emailEl.value.trim());
      sessionStorage.setItem('authflow_otp_ts', Date.now().toString());

      showAlert(alertEl, '✅ Code sent! Redirecting...', 'success');
      await delay(800);
      window.location.href = '2fa.html';

    } catch (err) {
      console.error('[AuthFlow] Error:', err);
      let msg = 'Could not send verification code. ';
      if (err.status === 400) msg += 'Template variable mismatch (status 400).';
      else if (err.status === 401) msg += 'Invalid Public Key (status 401).';
      else if (err.status === 404) msg += 'Service ID or Template ID not found (status 404).';
      else if (err.text) msg += err.text;
      else msg += 'Check browser console (F12) for details.';
      showAlert(alertEl, msg, 'error');
      setButtonLoading(loginBtn, false);
    }
  });

  document.querySelector('.auth-form-wrapper')?.classList.add('animate-fade-in');
})();
