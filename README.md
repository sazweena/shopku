# ShOpKU — clickable prototype

Keusahawanan Sosial (Tugasan 1). Target group: OKU. Sales and services platform.

## How to open
Double-click `index.html` (Chrome recommended).
- On a laptop it shows a phone frame.
- On a phone, or a narrow window, it goes full-screen.
- Nothing to install. Cart, orders and bookings are saved in the browser.
- To start fresh: **Profil → Set semula data demo**.

## What's inside
| Screen | What it shows |
|---|---|
| Onboarding | 3 slides plus a BM/EN choice |
| Utama | Search, promo banners, the "income generated for OKU" counter, categories, featured makers, product grid |
| Produk | Price, story behind the product, NGO-verified seller card, 🔊 *Dengar* (read aloud), add to cart / buy now |
| Servis | Lipat baju, gosok, jahit, cuci kereta, refleksologi, reka grafik, data entry |
| Tempahan | Pick a date and time, service method, units, notes. Shows a "text-only" note for Deaf providers |
| Bakat | OKU talent directory, filterable by type and state |
| Profil bakat | Products, services, reviews, story, NGO partner, *Sokong* (follow) |
| Troli → Checkout | FPX / e-wallet / COD (mock), then a success screen showing how much went to the OKU maker |
| Profil | Orders, bookings, language, large text, high contrast, About & NGO partners |

Accessibility is part of the pitch:
- BM/EN toggle
- **Aa** large text and high-contrast mode
- 44px+ tap targets, screen-reader labels, read-aloud
- Disability shown only when the maker opts in

## 2-minute demo script
1. Home → tap **Sambal Bilis Mak Ros** → press 🔊 Dengar → scroll to the story and NGO badge.
2. **Tambah ke Troli**.
3. Bottom nav **Servis** → **Lipat Baju** (Encik Hafiz, OKU pendengaran). Point out the "text/chat only" note. Pick Saturday and any open time → **Sahkan Tempahan**.
4. **Troli** → **Daftar Keluar** → **Buat Pesanan**. Show the "💚 RM… terus kepada Mak Ros" impact message.
5. Tap **BM → EN** and **Aa** in the top bar to show the accessibility features.

## Files
- `index.html` — shell and phone frame
- `assets/css/app.css` — styles and themes (large text, high contrast)
- `assets/js/data.js` — sample NGOs, talents, products and services. Edit this to change the content.
- `assets/js/i18n.js` — BM/EN text
- `assets/js/app.js` — router, screens and cart/booking logic

## Sharing online (optional)
Upload the folder to Netlify Drop (drag and drop) or GitHub Pages to get a free link.

> All names, NGOs and products are fictional examples. Revenue split: 90% to the maker and 10% platform fee. This is an assumption to confirm in the business model.
