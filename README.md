# SealBox (Qrbox)

A family of UPI QR boxes for Indian businesses. You type the amount, the box shows a UPI QR with that amount locked in, and it turns green only when your bank has confirmed the money. No SIM, no Wi-Fi in the small boxes, no monthly rent.

**Live site:** https://rehancodes-web.github.io/Qrbox/

**Status:** prototype in development. Not certified by NPCI, RBI, BIS or WPC yet. Demo QR codes point to a placeholder UPI ID and cannot receive money.

## Models

| Model | Price (target) | For | Key hardware |
|---|---|---|---|
| Mandi | ₹899 | Carts, stalls, tea shops | ESP32-C3, Bluetooth only, 1.54" e-paper, 16 physical rubber keys, 1,000 mAh, night lamp |
| Dukaan | ₹1,999 | Kirana, chemists, small restaurants | ESP32-S3, Bluetooth + Wi-Fi, 3.5" touch screen, physical ✕ and ✓, 3,000 mAh, USB billing link |
| Pro | ₹3,999 | Supermarkets, chains, busy restaurants | ESP32-S3, Wi-Fi only, 4" 480×480 touch, NFC, 2×18650, tamper switch |

## Site pages

| Page | What it covers |
|---|---|
| `index.html` | Home, the three boxes |
| `models.html` | How each kind of business runs, feature matrix, which to buy |
| `mandi.html`, `dukaan.html`, `pro.html` | Interactive box simulator, features, foolproofing, specs |
| `assembly.html` | Scroll-scrubbed exploded view of each model, every part numbered and explained |
| `payments.html` | UPI payment journey and every outcome, with RBI/NPCI timelines |
| `security.html` | Threats and defences, signed PAID message format |
| `ecosystem.html` | What each model connects to, basic-phone support, developer interfaces |
| `build.html` | Build plan, block diagrams, parts lists with costs, pin maps, QR format, BLE and USB protocols, firmware states, assembly, factory test, certification |
| `pricing.html`, `faq.html`, `sources.html` | Buying information and sources |
| `design.html` | Industrial design plan: diagnosis, rules, proportions, directions considered, screen system, decision |

Shared code is in `assets/`: `site.css`, `site.js` (header, footer, QR helpers), `device.js` (box simulators), `teardown.js` (exploded-view engine and model geometry).

## Research

`research/rehanp_bluetooth_upi_qr_box.md` is the original research and decision brief.

Figures on the site are tagged *reported* (with sources), *derived*, or *assumed/target*. Prices and parts costs are estimates until supplier quotes are in.
