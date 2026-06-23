# AuthFlow

A modern authentication UI — Login, Sign-Up, 2FA OTP, Forgot Password, and Dashboard.

Built with pure HTML, CSS, and JavaScript. No frameworks, no build step.

## Live Demo

🔗 [View on AWS](<!-- add your S3 URL here after deployment -->)

## Features

- Login with email/password + social buttons
- Sign-up with password strength indicator
- Two-factor authentication (real OTP via EmailJS)
- Forgot password flow
- Dashboard with navbar, stats, activity feed
- Fully responsive (mobile, tablet, desktop)
- Accessible (ARIA, keyboard navigation, reduced motion)

## Setup

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/auth-flow.git
cd auth-flow
```

### 2. Configure EmailJS

```bash
cp scripts/emailjs-config.example.js scripts/emailjs-config.js
```

Edit `scripts/emailjs-config.js` and fill in your credentials from [emailjs.com](https://emailjs.com).

### 3. Run locally

```bash
python -m http.server 3000
```

Open `http://localhost:3000/index.html`

## Deploying to AWS S3

See deployment instructions in the project docs.

## Tech Stack

- HTML5, CSS3 (custom properties / design tokens)
- Vanilla JavaScript (ES2020)
- [EmailJS](https://emailjs.com) for OTP emails
- AWS S3 + CloudFront for hosting
