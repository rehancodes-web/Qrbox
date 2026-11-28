# SealBox (Qrbox)

A square UPI counter box for Indian MSMEs. You type the amount, the box shows a UPI QR with that amount locked in, and it turns green only when your bank has confirmed the money. The box has no SIM and no Wi-Fi: it pairs with the owner's phone over Bluetooth.

**Status:** prototype concept. Not certified by NPCI or RBI. The demo QR on the site points to a placeholder UPI ID and cannot receive money.

## What's here

| Path | What it is |
|---|---|
| `index.html` | Product website: live box demo, scroll-driven exploded teardown of all 7 layers, UPI payment journey and outcomes, foolproof screen states, security, feature-phone (Nokia) support, MSME features, comparison, pricing and FAQ. Open it in any browser; no build step. |
| `research/rehanp_bluetooth_upi_qr_box.md` | Research and decision brief: problem graph, existing products, gap table, five candidate solutions, feasibility, hardware cost estimate, integrations and the build plan. |

## Key ideas

- **Signed "PAID":** the box shows green only for a confirmation signed by the paired phone for that exact sale reference, amount and counter. Fake screenshots, fake soundbox sounds and spoofed Bluetooth messages can't trigger it.
- **Locked payee:** the UPI ID is stored in the box and the payee name is always on screen.
- **Two verification tiers:** Business (merchant account through a licensed payment aggregator, server-confirmed) and Solo (personal UPI ID, matched from the owner's UPI app notification with a unique paise value).
- **Feature phones:** a one-button mode shows the number and amount in big digits for UPI 123PAY customers; Row Mode and SMS Link (Bluetooth MAP, still to be tested on real handsets) for owners with feature phones.

Figures on the site are tagged *reported* (with sources), *derived*, or *assumed/target*. Prices are proposals.
