# VoltTech — Project Structure

```
volttech/
├── index.html              ← Main HTML
├── README.md               ← This file
├── css/
│   └── style.css           ← All styles (dark/light theme, modals, WhatsApp)
├── js/
│   ├── particles-config.js ← Particles.js config
│   ├── hero-animations.js  ← Three canvas hero animations
│   ├── main.js             ← Theme, nav, reveal, counters, gallery, lightbox
│   └── interactions.js     ← Service modals, EmailJS form, WhatsApp
└── assets/                 ← Drop your project photos here
```

## ✅ Functional Features

### WhatsApp Integration
- **Floating button** (bottom-right) — always visible, pulses to attract attention
- **Nav button** — green "WhatsApp" button in the navbar
- **Contact form fallback** — if EmailJS isn't configured, the form sends data directly to WhatsApp as a pre-filled message
- **Service modal CTA** — each "Request This Service" button opens WhatsApp with a pre-filled message about that specific service

### Service Modals (Learn More)
Click any service card to open a detailed modal showing:
- Full service description
- Bullet-point list of what's included
- "Request This Service" → WhatsApp link
- "Get a Quote" → scrolls to contact form

### Contact Form (EmailJS)
1. Go to https://emailjs.com and create a free account
2. Create a **Service** (connect your email/Gmail)
3. Create an **Email Template** using these variables:
   - `{{from_name}}`, `{{from_phone}}`, `{{from_email}}`
   - `{{service}}`, `{{location}}`, `{{message}}`
4. Open `js/interactions.js` and replace:
   ```js
   const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';
   const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';
   const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
   ```
   **Until you do this, the form automatically falls back to WhatsApp** — so it always works.

## Adding Real Photos
Drop images into `assets/` and replace any `.gal-img` div with:
```html
<img src="assets/your-photo.jpg" alt="Description" style="width:100%;height:100%;object-fit:cover"/>
```

## WhatsApp Number
The number `237650218174` appears in `js/interactions.js` (top of file).
Change the `WA_NUMBER` constant to update it everywhere at once.
