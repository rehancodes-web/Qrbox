# rehanp · Bluetooth UPI QR box for street vendors

*Research date: 28 Nov 2026. Every number is marked **reported** (from a source), **derived** (calculated by me) or **assumed** (my estimate, needs checking).*

---

## Step 0 · Frame it

**The problem in one paragraph.** In India, a QR code with the amount already filled in (a "dynamic QR") is shown today mainly on card machines and on soundboxes that cost money every month. A small vendor, like an onion seller, mostly uses a printed QR with no amount on it. So the customer types the amount, can type the wrong one, and the vendor has to trust a screen or a sound to know the money came. The idea: a small square box with a keypad. The vendor types the amount, the box shows the QR right away, and the box links to the vendor's phone over Bluetooth (no Wi-Fi, no SIM). The phone checks that the money really arrived. It has to be secure. And it has to deal with **Nokia-style feature phones**, on both sides of the counter.

| Item | Detail |
|---|---|
| Who suffers | Street vendors, mandi sellers, tea stalls, small kirana shops. Also their customers who own feature phones. |
| Where | All of India. Most of all in semi-urban and rural markets, with weak signal and many feature phones. |
| How often | Dozens of payments a day per vendor (*assumed*) |
| Constraints | No Wi-Fi. Bluetooth to the vendor's phone. Cheap (it must compete with a ₹125/month soundbox rental, *reported*). Readable in sunlight, usable with wet or dirty hands. Must follow NPCI rules. |
| How it will be judged | Not stated. I assumed: (1) price to the vendor, (2) fraud resistance, (3) works with a feature phone, (4) setup in under 5 minutes, (5) battery lasts a full market day. |

---

## Step 1 · Problem graph (pass 1)

```mermaid
graph TD
  R["ROOT: Small vendors cannot show an amount-locked UPI QR cheaply, without Wi-Fi, and know for sure they were paid (stated)"]

  R --> A["A. Dynamic QR only on card machines and soundboxes (stated)"]
  R --> B["B. No Wi-Fi at the stall (stated)"]
  R --> C["C. Payment proof is weak (stated: 'verification')"]
  R --> D["D. Security (stated)"]
  R --> E["E. Nokia / feature phones (stated)"]

  A --> A1["Cost: about ₹125/month soundbox rent (found)"]
  A --> A2["Static QR: customer types amount, can type it wrong (found)"]

  B --> B1["Bluetooth to the phone instead of Wi-Fi (stated)"]
  B --> B2["Weak 2G/4G in mandis (found)"]

  C --> C1["Fake payment screenshots (found)"]
  C --> C2["Fake UPI apps that play a fake 'paid' sound (found)"]
  C --> C3["Vendor busy, cannot open the bank app for every sale (found)"]

  D --> D1["Someone pairs with the box and changes the payee UPI ID (found)"]
  D --> D2["Someone fakes a 'PAID' Bluetooth message to the box (found)"]
  D --> D3["Sticker placed over the QR (found)"]

  E --> E1["Customer has a feature phone: no camera or no app, cannot scan (found)"]
  E --> E2["Vendor has a feature phone: cannot run an app to verify (found)"]
```

---

## Step 2 · Listen to the world

| # | Pain (what people say) | Source, date | Industry | How often × how bad × would pay (1–5 each) |
|---|---|---|---|---|
| 1 | Fraudsters use fake UPI apps to fake payments at shops. The soundbox plays a confirmation but no money moves. Advice: check the bank app, not the soundbox. | [Zee Business](https://zeebiz.com/trending/news-fraud-alert-beware-fake-upi-apps-causing-big-losses-for-small-businesses-street-vendors-daily-wage-workers-307846), 2025 | Street vendors, small retail | 4 × 4 × 4 = **64** |
| 2 | UPI fraud: ₹805 crore across 10.64 lakh cases in the first 8 months of FY26 (Lok Sabha reply). This is all UPI fraud, not only screenshot fraud. | Cited by [Pine Labs](https://www.pinelabs.com/blog/fake-payment-screenshot-fraud-a-2026-guide-to-staying-safe-on-upi-apps), 2026 | All | (scale, *reported*) |
| 3 | A fake Google Pay screenshot was used to take ₹16,000 of jewellery | [Onmanorama](https://www.onmanorama.com/news/kerala/2026/09/01/google-pay-scam-jewelry-theft-muvattupuzha.html), 1 Sep 2026 | Retail | 3 × 5 × 4 = **60** |
| 4 | Kerala Police warning signs: a customer in a hurry, the payment sound coming from the customer's phone, blurry screenshots | Kerala Police advisory, Jul 2025, via [search summary of Razorpay/Cashfree pages](https://razorpay.com/learn/fake-payment-screenshot-scam/) | Retail | — |
| 5 | Vendors pay about ₹125/month for a soundbox (Jio's claim when it launched free JioSoundPay) | [The Print](https://theprint.in/economy/jio-launches-free-for-life-sound-pay-feature-on-jio-bharat-phone/2461297), 25 Jan 2025 | Kirana, vegetable vendors | 5 × 2 × 3 = **30** |
| 6 | A software soundbox only reads the phone's notifications, so it is only as trustworthy as the notification | [billcut.com](https://www.billcut.com/blogs/fraud-bots-targeting-payment-soundboxes); [AlertBox on Play Store](https://play.google.com/store/apps/details?id=com.alertbox.app) | Small merchants | 3 × 3 × 2 = **18** |
| 7 | PhonePe brought UPI 123Pay to feature phones on 31 Aug 2026, aimed at about 20 crore users without internet (*reported*) | [BW Disrupt](https://www.bwdisrupt.com/article/phonepe-launches-upi-123pay-for-feature-phones-to-reach-20-cr-users-without-internet-621659), Sep 2026 | Feature-phone users | big new group of payers |

**New nodes from step 2:** C4 "a soundbox announcement can itself be faked" · E3 "UPI 123Pay is growing fast (PhonePe, Aug 2026)" · A3 "MDR: 0.4% on merchant payments over ₹2,000 from 15 Oct 2026; small-merchant QR stays free" ([Business Today](https://www.businesstoday.in/personal-finance/story/upi-mdr-rules-rs12-on-rs3000-rs200-on-rs50000-and-rs300-cap-on-rs75000-payments-check-faqs-555724-2026-09-15), 15 Sep 2026, *reported*, primary NPCI circular not found).

---

## Step 3 · Already solved? (3 passes)

### What already exists

| Product | What it does | Source |
|---|---|---|
| **Bonrix DQR-222** (Ahmedabad) | **Bluetooth (BLE) dynamic-QR display and soundbox with an Android app.** 3.5" screen. Also takes a Bluetooth keypad or remote. About ₹2,450 (vendor page, *reported*). | [Bonrix](https://www.bonrix.co.in/bonrix-dqr-222-android-app-for-bluetooth-upi-soundbox-dynamic-qr-display.html); [Embedded Innovations](http://www.embedded-innovations.com/bonrix-dqr-222-dynamic-qr-soundbox-with-usb-bluetooth-for-android-and-desktop-billing-upi-payments.html) |
| Razorpay DQR Q161 | Keypad on the back, dynamic QR, soundbox. Uses 4G. | [Medium case study](https://medium.com/@ashukumar-productdesigner/dynamic-soundbox-from-razorpay-pos-upi-card-payment-case-study-a8ebe1856888) |
| Mantra MS30, iServeU, CCAvenue Soundbox Max | Dynamic QR on a 2.4" screen with a keypad. 4G or Wi-Fi. | [Mantra](https://www.mantratec.com/products/UPI-Payment-Sound-Box-MS30), [iServeU](https://iserveu.in/soundbox/), [CCAvenue](https://www.ccavenue.com/soundbox-max) |
| Decentro Dynamic QR Soundbox | Keypad and dynamic QR, launched 4 Nov 2026. Connectivity not confirmed. | [Business News Week](https://businessnewsweek.in/business/decentro-adds-a-voice-to-its-offline-qr-with-soundbox-launch/) |
| JioSoundPay | Announces UPI payments on a ₹699 JioBharat feature phone, free. **No QR display, no amount on the QR.** | [Tribune](https://www.tribuneindia.com/news/business/jio-launches-free-for-life-sound-pay-feature-on-jio-bharat-phone), Jan 2025 |
| Nokia 105 (2023) / 106 4G / 105 Classic | UPI 123PAY built in: send and receive money with no internet | [Fone Arena](https://www.fonearena.com/blog/393841/nokia-105-2023-nokia-106-4g-price-india-features.html), [GSMArena](https://www.gsmarena.com/nokia_105_classic_features_price_sale_date-news-60372.php) |
| UPI 123PAY | 4 ways to pay from a feature phone: IVR call, app on the phone, missed call, **sound-based (ToneTag)** | [NPCI product booklet](https://www.npci.org.in/PDF/npci/upi-123pay/Product-Booklet.pdf) |
| ToneTag RetailPod | A merchant device that receives sound-based payments from feature phones | [Inc42](https://inc42.com/startups/how-tonetag-makes-digital-payments-possible-for-feature-phone-users/) |
| UPI Lite X | Offline NFC payments up to ₹500. **Android only**, so it does not help feature phones. | [NPCI](https://npci.org.in/what-we-do/upi-lite/upi-lite-x/product-overview) |
| DIY ESP32 projects | QR on a screen (Razorpay, local Wi-Fi), soundbox that reads a Gmail payment alert. No BLE + keypad + verification together. | [Hackster](https://www.hackster.io/Himanshudada/esp32-upi-payment-terminal-with-razorpay-30e8ec), [CircuitDigest](https://circuitdigest.com/news/this-diy-esp32-soundbox-announces-real-upi-payments-in-about-2-seconds-no-merchant-account-needed) |

> **Important:** the basic idea, "a Bluetooth dynamic-QR box paired to a phone app", **already exists** (Bonrix). So the box alone is not new. What is new has to be in the gaps below, mainly **security** and **Nokia**.

### Gap table

| Node | Who solves it today | What they miss |
|---|---|---|
| A. Dynamic QR off card machines | Bonrix, Razorpay, Mantra, iServeU, CCAvenue, Decentro | Most need 4G/Wi-Fi and a monthly rent. Bonrix's Bluetooth model is driven by a billing app or keypad. None is built for a mandi (sunlight screen, wet hands, all-day battery). |
| A2. Wrong amount typed | Every dynamic QR | Solved, **pruned** |
| B1. Bluetooth instead of Wi-Fi | Bonrix DQR-222 | Partly solved. No published security model. |
| C1/C2/C4. Fake screenshot, fake sound | Soundbox with a server feed | Only true if the box gets confirmation from a server. A phone-notification soundbox can still be fooled. **No device shows "PAID" only for this exact sale's reference number.** |
| C3. Vendor too busy to check | Soundboxes | Solved for smartphone + 4G. **Not solved for a feature-phone vendor without a soundbox.** |
| D1. Payee UPI ID swapped over Bluetooth | Nobody publishes this | **Unsolved** |
| D2. Fake "PAID" Bluetooth message | Nobody publishes this | **Unsolved** |
| D3. Sticker over the QR | Fixed by an on-screen QR | Solved by the box, **pruned** |
| E1. Customer with a feature phone | 123PAY IVR, ToneTag RetailPod | The QR box gives them nothing. They need the vendor's number or UPI ID shown big and clear, or a sound mode. |
| E2. Vendor with a feature phone | JioSoundPay (Jio phones only), bank SMS | **No Bluetooth box can verify payments through a Nokia.** Unsolved. |
| NEW F. Vendors share a market row; one has a smartphone, the others have Nokias | Nobody | **Unsolved** (found in pass 2) |
| NEW G. Small merchant (P2PM) limit: ₹1 lakh/month into a personal account, moved to merchant after 3 months above it ([Business Today](https://www.businesstoday.in/personal-finance/story/upi-mdr-rules-rs12-on-rs3000-rs200-on-rs50000-and-rs300-cap-on-rs75000-payments-check-faqs-555724-2026-09-15), *reported*) | Nobody warns the vendor | **Unsolved** (found in pass 2) |

Pass 3 added no new nodes, so the loop stopped.

```mermaid
graph TD
  R["ROOT: amount-locked UPI QR + sure payment proof, no Wi-Fi, cheap"]
  R --> A["A. Dynamic QR off card machines: PARTLY (Bonrix BLE exists)"]
  R --> C["C. Payment proof"]
  R --> D["D. Security"]
  R --> E["E. Nokia / feature phones"]
  R --> F["F. Shared market row (found): UNSOLVED"]
  R --> G["G. ₹1 lakh/month P2PM limit (found): UNSOLVED"]
  C --> C1["Fake screenshot / fake sound: PARTLY"]
  C --> C3["Busy vendor: PARTLY"]
  C --> C4["PAID tied to this exact sale: UNSOLVED"]
  D --> D1["Payee UPI ID swap: UNSOLVED"]
  D --> D2["Fake PAID over Bluetooth: UNSOLVED"]
  E --> E1["Customer feature phone: PARTLY (123PAY, ToneTag)"]
  E --> E2["Vendor feature phone: UNSOLVED"]
  style C4 fill:#fdd
  style D1 fill:#fdd
  style D2 fill:#fdd
  style E2 fill:#fdd
  style F fill:#fdd
  style G fill:#fdd
```

---

## Step 4 · Top 5 unbuilt solutions

**Ideas considered (13):** bonded BLE box with signed PAID · MAP SMS reader · big-number 123PAY screen · ToneTag sound mode · buddy-phone mesh · offline signed ledger · P2PM limit warning · e-paper solar box · 4G Cat-1 version · NFC sticker on the box · voice-announce on the box · QR in the vendor's phone case · paise-tag amount matching. Dropped: the 4G version (that is what a soundbox already is), the NFC sticker (UPI Lite X is Android only), the phone-case QR (no keypad).

### The 5 kept

| # | Name | One-line pitch |
|---|---|---|
| **S1** | **SealBox: signed-PAID Bluetooth QR box** | The box makes the QR itself, offline, with a one-time sale reference. It shows "PAID" **only** when the paired phone sends back a cryptographically signed confirmation for that exact reference and amount. Fake sounds, fake screenshots and fake Bluetooth messages cannot turn it green. |
| **S2** | **NokiaLink: feature-phone vendor mode** | The box connects to the vendor's Nokia over Bluetooth like a car kit does, reads the bank's "credited" SMS (Bluetooth MAP profile), and matches it to the sale with a unique paise tag (₹40 becomes ₹40.07). No app needed on the phone. |
| **S3** | **Two-door screen for feature-phone customers** | One key switches the screen from the QR to a big "Pay ₹40 to 98xxxxxx12 / name" for UPI 123PAY IVR or app users. A later version can add a ToneTag sound-pay mode through the box's speaker. |
| **S4** | **Row Mode: buddy verification** | One smartphone in a market row verifies payments for up to 8 neighbouring boxes, each with its own UPI ID, over Bluetooth. Vendors with Nokias get verified payments without owning a smartphone. |
| **S5** | **Khata Seal: offline signed ledger** | The box keeps a tamper-proof log of every amount asked and every amount confirmed. It syncs when a phone is near, warns before the ₹1 lakh/month small-merchant limit, and gives an end-of-day total and a record that could support a loan. |

### Coverage matrix (✔ covers, ◐ partly)

| Node | S1 | S2 | S3 | S4 | S5 |
|---|---|---|---|---|---|
| Root | ✔ | ✔ | ◐ | ✔ | ◐ |
| A. Dynamic QR, cheap | ✔ | ✔ | ✔ | ✔ | — |
| B. No Wi-Fi | ✔ | ✔ | ✔ | ✔ | ✔ |
| C1/C2 Fake screenshot or sound | ✔ | ◐ | — | ✔ | — |
| C3 Busy vendor | ✔ | ✔ | — | ✔ | ◐ |
| C4 PAID tied to the exact sale | ✔ | ◐ (paise tag) | — | ✔ | ✔ |
| D1 Payee swap | ✔ | ✔ | ✔ | ✔ | ◐ |
| D2 Fake PAID message | ✔ | ✔ | — | ✔ | ◐ |
| E1 Customer feature phone | — | — | ✔ | — | — |
| E2 Vendor feature phone | — | ✔ | — | ✔ | — |
| F Shared row | — | — | — | ✔ | — |
| G P2PM limit | — | — | — | — | ✔ |
| **Nodes covered** | **8** | **8** | **5** | **9** | **6** |

These are not rival products. S1 is the core. S2 to S5 are modes in the same firmware.

---

## Step 5 · Side effects

| Solution | Also helps |
|---|---|
| S1 SealBox | Auto-rickshaws and cabs (driver can't look at the phone while driving), delivery cash-on-delivery agents, temple donation counters, college canteens, parking attendants. The signed-confirmation idea also works for any device that must trust a phone over Bluetooth (EV chargers, vending machines). |
| S2 NokiaLink | Elderly and low-literacy users who only own a feature phone. Any device that needs a feature phone's SMS: farm sensor alerts, OTP display for shared family phones. |
| S3 Two-door screen | NPCI's goal of putting 123PAY in front of the ~20 crore feature-phone users PhonePe is targeting (*reported*). Fuel pumps and ration shops in rural areas. |
| S4 Row Mode | Weekly haats, fairs (melas), women's self-help groups selling together, farmer producer organisations. |
| S5 Khata Seal | Micro-loans (proof of daily sales for lenders such as PM SVANidhi), income records for tax and GST thresholds, NGOs measuring vendor income. |

---

## Step 6 · Feasibility (1 = hard, 5 = easy)

| | Data | Tech | Time | Cost | Rules | Risk | Notes |
|---|---|---|---|---|---|---|---|
| **S1** | 5 | 4 | 4 | 4 | 4 | 4 | Data: the QR format is public. Tech: BLE Secure Connections + HMAC on an ESP32-S3 is standard. Time: about 6–8 weeks to a working demo (*assumed*). Cost: parts about ₹900–1,300 (*assumed*). Rules: to call it "merchant-grade" verification you need a payment-aggregator account (see S1 tiers below). Risk: depends on the vendor's phone being nearby and charged. |
| **S2** | 3 | 2 | 3 | 4 | 4 | 2 | **Main unknown:** I found no source confirming that Nokia 105 4G or similar phones support the Bluetooth MAP profile, and GSMArena lists one Nokia 105 4G version with no Bluetooth at all ([GSMArena](https://m.gsmarena.com/nokia_105_4g-10966.php)). This must be tested on real handsets before promising it. Bank SMS formats differ by bank. |
| **S3** | 5 | 5 | 5 | 5 | 4 | 5 | Showing a number and amount is trivial. The ToneTag sound mode needs a commercial partnership, so leave it out of v1. |
| **S4** | 4 | 3 | 3 | 4 | 3 | 3 | BLE on one phone can hold several connections. Rules: one person's app verifying other people's accounts raises consent and data-sharing questions; each vendor must link their own account, not share logins. |
| **S5** | 4 | 4 | 4 | 5 | 4 | 4 | Flash storage with signed records. The ₹1 lakh P2PM rule is from news reports; the primary NPCI circular still needs to be confirmed. |

**S2 scores 3 on Data and Time:** that is the minimum allowed, so it stays, but **only as an experiment**. It goes to the build plan as "test handsets first".

### How S1 verifies a payment (the security core)

**Two verification tiers, picked by the vendor:**

| Tier | How the phone knows the money came | Strength | Cost to the vendor |
|---|---|---|---|
| **Gold (merchant)** | The box's sale reference (`tr`) goes into the QR. The phone app asks a payment aggregator's server (Razorpay, Cashfree, PayU dynamic-QR APIs) "was `tr` paid, and how much?" The server answers from the bank network. | Strongest. A customer cannot fake it. | KYC as a merchant. Free under ₹2,000 per payment; 0.4% above that from 15 Oct 2026 (*reported*). |
| **Silver (personal UPI ID)** | The app reads the payment notification from the vendor's own UPI or bank app (Android notification access) and matches **amount + paise tag + time window**. | Medium. A customer's fake app cannot write a notification on the vendor's phone, but malware on the vendor's phone could. | Free. Stays in the small-merchant (P2PM) category. |

**Bluetooth security, step by step:**

1. **Pairing only by touch.** The vendor holds a button on the box for 5 seconds. The box shows a 6-digit code; the phone shows the same code; the vendor confirms (BLE "LE Secure Connections", numeric comparison). One phone only. A stranger nearby cannot pair silently.
2. **Payee UPI ID locked on the box.** The UPI ID and name are saved in the box's encrypted flash. Changing them needs the button held again **and** the box shows the new name for the vendor to confirm. The payee name is always shown under the QR, so a swap is visible. *(Fixes D1.)*
3. **The box makes the QR itself.** It builds `upi://pay?pa=…&pn=…&am=40.07&tr=<random 12 chars>&tn=…` from its own keypad, so the phone can't change the amount, and the QR still works if the phone is away.
4. **Signed "PAID".** After pairing, the box and the phone share a secret key. The phone's message is `PAID(tr, amount, UTR, counter)` + an HMAC-SHA256 tag. The box checks the tag, checks that `tr` and amount match **the sale on screen**, and checks that the counter has gone up (stops replays). Anything else is ignored. *(Fixes D2, C4.)*
5. **Hardware protection.** ESP32-S3 secure boot + flash encryption, so a stolen box can't be reflashed to show fake "PAID".
6. **The box never speaks "PAID" from a sound it hears.** It only uses the signed message. A customer's phone playing a fake soundbox voice does nothing. *(Fixes C2.)*

---

## Step 7 · Delivery form

| Solution | Form | Why | Minimum demo version |
|---|---|---|---|
| S1 | **Hardware + Android app** | The QR must be on a device the customer sees; verification comes from the phone | ESP32-S3 + 2.8" square screen + 4×4 keypad + battery. Android app (Kotlin) with Silver tier working end to end; Gold tier against an aggregator **sandbox**. |
| S2 | Hardware firmware mode | The data only comes from the feature phone's SMS | Box acting as a Bluetooth MAP client against **one** handset that is proven to support MAP |
| S3 | Firmware screen mode | Pure display | One key toggles QR ↔ big number |
| S4 | Android app feature | The smartphone is the hub | One phone verifying 2 boxes with 2 UPI IDs |
| S5 | Firmware + app screen | Box stores, app shows | End-of-day total on the box screen; P2PM warning in the app |

**Box hardware (all *assumed* prices, check with suppliers):**

| Part | Pick | Why | Approx. ₹ |
|---|---|---|---|
| Chip | ESP32-S3 (BLE 5, secure boot, flash encryption) | Cheap, well-known, has the security features | 250–350 |
| Screen | 2.8" square-ish IPS, **or** a sunlight-readable memory/transflective LCD | Outdoor mandi light | 250–600 |
| Keypad | Sealed 4×4 rubber membrane | Wet, dirty hands | 60–120 |
| Power | 18650 cell (2,600 mAh) + USB-C charger | Full market day | 150–220 |
| Speaker | 8 Ω small speaker + amp | "₹40 received" voice | 40–80 |
| Case | Square ABS, splash-proof | | 100–200 |
| **Total** | | | **≈ ₹850–1,570** (*derived* from the rows) |

Compare: Bonrix Bluetooth box ≈ ₹2,450 (*reported*); soundbox rent ≈ ₹125/month = ₹1,500/year (*reported*).

---

## Step 8 · Integrations

| Service | Purpose | Free tier | Cost | Where the key lives |
|---|---|---|---|---|
| **Razorpay / Cashfree / PayU QR APIs** | Gold tier: create a reference, check payment status | Sandbox free | No per-call fee published for status checks; MDR per payment: 0 under ₹2,000, 0.4% above (*reported*) | **Your small server**, never in the app or box |
| Android NotificationListenerService | Silver tier: read the vendor's own UPI app notifications | Free (built into Android) | — | On the vendor's phone, no key |
| Bluetooth MAP (client on the box) | S2: read bank SMS from a feature phone | Free (Bluetooth standard) | — | Pairing key in the box's encrypted flash |
| Supabase or Firebase | Vendor sign-in, box registry, backup of the ledger (optional) | Free tier fits a pilot | Low at pilot scale (*assumed*) | Server side |
| MSG91 / any DLT SMS | Daily summary SMS to a feature-phone vendor (optional) | Paid | ~₹0.15–0.25 per SMS (*assumed*) | Server side |
| ToneTag | S3 v2: sound-based 123PAY receiving | Partnership only | Not public | Their side |
| **AI models** | **Not needed for v1.** Parsing bank notifications and SMS is more reliable with fixed rules per bank than with an LLM. A small on-device model is not needed. A vision model could later help the app read a printed static QR during setup. | — | — | — |

---

## Step 9 · Decision brief

### Final graph

```mermaid
graph TD
  R["ROOT: amount-locked UPI QR + sure proof, no Wi-Fi, cheap, works with Nokias"]
  R --> S1["S1 SealBox: box makes QR, PAID only with signed proof"]
  R --> S2["S2 NokiaLink: read bank SMS from a Nokia over Bluetooth (experiment)"]
  R --> S3["S3 Two-door screen: big number for 123PAY customers"]
  R --> S4["S4 Row Mode: one smartphone verifies a row of boxes"]
  R --> S5["S5 Khata Seal: signed ledger + ₹1 lakh limit warning"]
  S1 --> C["Fake screenshot / sound / Bluetooth message: blocked"]
  S1 --> D["Payee swap: blocked by on-box confirm"]
  S2 --> E2["Vendor with a Nokia"]
  S4 --> E2
  S3 --> E1["Customer with a Nokia"]
  S5 --> G["P2PM limit, loan record"]
```

### Scores in one place

| | Nodes covered | Side effects (best one) | Data | Tech | Time | Cost | Rules | Risk |
|---|---|---|---|---|---|---|---|---|
| **S1 SealBox** | 8 | Autos, delivery, canteens | 5 | 4 | 4 | 4 | 4 | 4 |
| S2 NokiaLink | 8 | Elderly and feature-phone families | 3 | 2 | 3 | 4 | 4 | 2 |
| S3 Two-door screen | 5 | Rural 123PAY reach | 5 | 5 | 5 | 5 | 4 | 5 |
| S4 Row Mode | 9 | Haats, self-help groups | 4 | 3 | 3 | 4 | 3 | 3 |
| S5 Khata Seal | 6 | Micro-loans | 4 | 4 | 4 | 5 | 4 | 4 |

### The Nokia question, answered plainly

There are **two different Nokia cases**, and you need both:

1. **The customer has a Nokia** (no camera, or no scanning app). They **can** pay with UPI 123PAY, which is built into the Nokia 105 (2023), 106 4G and 105 Classic. They pay **to a mobile number or UPI ID**, not a QR. So the box needs a mode that shows **"Pay ₹40 to 98xxxxxx12 – Ramesh Onions"** in big digits (S3). Later: sound-based pay with ToneTag.
2. **The vendor has a Nokia.** Then there is no app to verify payments, and **this is the real gap nobody has solved** (except Jio's own SoundPay, only on JioBharat phones). Three paths, best first:
   - **Row Mode (S4):** a neighbour's smartphone verifies for them. Works today.
   - **NokiaLink (S2):** the box reads the bank's "credited" SMS from the Nokia over Bluetooth. **Only if the handset supports Bluetooth MAP. Not confirmed; must be tested.**
   - **Fallback:** the box shows a unique paise amount (₹40.07). The vendor glances at the bank SMS for that exact amount and presses ✔ on the box. Not automatic, but much harder to fool than a screenshot.

### Recommendation

**Build S1 SealBox as the core, with S3 (two-door screen) and S5 (ledger) as firmware modes from day one.** Treat **S2 (NokiaLink) as a 1-week handset experiment** before promising it, and **S4 (Row Mode)** as version 2.

Why:
- S1 is the only option that fixes what Bonrix and the soundboxes leave open: **a "PAID" that can't be faked**, and **a payee that can't be swapped**. That is the real "make it secure" answer, and it's your difference from Bonrix.
- S3 and S5 are nearly free to add and cover the Nokia customer and the ₹1 lakh/month rule.
- S2 could be the big win for Nokia vendors, but it depends on one unknown (MAP support), so test it before betting on it.

### First build plan (demo)

| Week | Build | Real or simulated |
|---|---|---|
| 1 | **Handset test for S2:** pair an ESP32 MAP client with Nokia 105 4G (2024), Nokia 110 4G, JioBharat, Lava, Itel. Record which ones expose SMS. | Real |
| 1–2 | Box: keypad → amount → QR on screen with unique `tr` and paise tag. Payee name under the QR. | Real |
| 2–3 | BLE pairing with numeric comparison, payee lock, HMAC-signed PAID with counter | Real |
| 3–4 | Android app, Silver tier: read the vendor's UPI app notification, match, send signed PAID | Real (real ₹1 payments to your own UPI ID) |
| 4–5 | Gold tier: aggregator dynamic-QR status check through a small server | **Simulated** with the aggregator's sandbox |
| 5 | Two-door screen (QR ↔ big number for 123PAY) | Real display; the 123PAY payment itself is real if a Nokia 105 is at hand |
| 5–6 | Ledger + end-of-day total + P2PM warning | Real on the box; P2PM threshold **simulated** with test numbers |
| 6 | Attack demo: fake soundbox audio, a second phone trying to pair, a replayed PAID message. All must fail. | Real |
| — | ToneTag sound mode, Row Mode | **Not in the demo** (labelled as roadmap) |

### Open questions to confirm

1. Do Nokia/HMD, Lava, Itel and JioBharat feature phones support Bluetooth **MAP**? (No source found. Must test.)
2. Current NPCI primary circulars for the P2PM ₹1 lakh/month rule and the 2026 MDR change (I only found news reports).
3. Whether NPCI's **signed-QR** (`sign` parameter) rules apply to a personal UPI ID shown on a device. The 2017 linking spec lists `sign` as mandatory ([UPI Linking Spec 1.6](https://www.labnol.org/files/linking.pdf)), but personal static QRs in use today don't carry it. A merchant (Gold tier) setup should follow the aggregator's signed-QR rules.

---

## Sources

- [Bonrix DQR-222 Bluetooth dynamic QR](https://www.bonrix.co.in/bonrix-dqr-222-android-app-for-bluetooth-upi-soundbox-dynamic-qr-display.html) · [Embedded Innovations](http://www.embedded-innovations.com/bonrix-dqr-222-dynamic-qr-soundbox-with-usb-bluetooth-for-android-and-desktop-billing-upi-payments.html)
- [Razorpay DQR case study](https://medium.com/@ashukumar-productdesigner/dynamic-soundbox-from-razorpay-pos-upi-card-payment-case-study-a8ebe1856888) · [Mantra MS30](https://www.mantratec.com/products/UPI-Payment-Sound-Box-MS30) · [iServeU](https://iserveu.in/soundbox/) · [CCAvenue Soundbox Max](https://www.ccavenue.com/soundbox-max)
- [Decentro soundbox launch, Nov 2026](https://businessnewsweek.in/business/decentro-adds-a-voice-to-its-offline-qr-with-soundbox-launch/)
- [JioSoundPay, The Print, Jan 2025](https://theprint.in/economy/jio-launches-free-for-life-sound-pay-feature-on-jio-bharat-phone/2461297) · [Tribune](https://www.tribuneindia.com/news/business/jio-launches-free-for-life-sound-pay-feature-on-jio-bharat-phone)
- [PhonePe UPI 123Pay for feature phones, BW Disrupt, Sep 2026](https://www.bwdisrupt.com/article/phonepe-launches-upi-123pay-for-feature-phones-to-reach-20-cr-users-without-internet-621659) · [MediaNama](https://www.medianama.com/2026/09/223-phonepe-upi-feature-phone-123pay/)
- [NPCI UPI 123PAY product booklet](https://www.npci.org.in/PDF/npci/upi-123pay/Product-Booklet.pdf) · [ToneTag, Inc42](https://inc42.com/startups/how-tonetag-makes-digital-payments-possible-for-feature-phone-users/)
- [Nokia 105 (2023) / 106 4G with UPI, Fone Arena](https://www.fonearena.com/blog/393841/nokia-105-2023-nokia-106-4g-price-india-features.html) · [Nokia 105 Classic, GSMArena](https://www.gsmarena.com/nokia_105_classic_features_price_sale_date-news-60372.php) · [Nokia 105 4G specs, GSMArena](https://m.gsmarena.com/nokia_105_4g-10966.php) · [HMD Nokia 105 4G (2024) Bluetooth guide](https://www.hmd.com/en_ae/support/nokia-105-4g-2024-user-guide/bluetooth)
- [Bluetooth MAP spec](https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/MAP_v1.4.3/out/en/index-en.html)
- [UPI Lite X, NPCI](https://npci.org.in/what-we-do/upi-lite/upi-lite-x/product-overview)
- [Fake UPI apps hurt vendors, Zee Business](https://zeebiz.com/trending/news-fraud-alert-beware-fake-upi-apps-causing-big-losses-for-small-businesses-street-vendors-daily-wage-workers-307846) · [Pine Labs fraud guide 2026](https://www.pinelabs.com/blog/fake-payment-screenshot-fraud-a-2026-guide-to-staying-safe-on-upi-apps) · [Onmanorama, Sep 2026](https://www.onmanorama.com/news/kerala/2026/09/01/google-pay-scam-jewelry-theft-muvattupuzha.html) · [Razorpay on screenshot scams](https://razorpay.com/learn/fake-payment-screenshot-scam/) · [billcut on soundbox fraud](https://www.billcut.com/blogs/fraud-bots-targeting-payment-soundboxes)
- [UPI MDR 2026, Business Today](https://www.businesstoday.in/personal-finance/story/upi-mdr-rules-rs12-on-rs3000-rs200-on-rs50000-and-rs300-cap-on-rs75000-payments-check-faqs-555724-2026-09-15) · [P2P collect ended, Business Today](https://www.businesstoday.in/amp/personal-finance/banking/story/npci-to-tighten-upi-rules-peer-to-peer-collect-feature-to-end-in-october-489244-2025-08-13)
- [UPI Linking Spec 1.6](https://www.labnol.org/files/linking.pdf) · [NPCI Circular 18 (2017)](https://www.npci.org.in/PDF/npci/upi/circular/2017/Circular18_BankCompliances_to_enbaleUPIMerchantecosystem_0.pdf)
- [ESP32 UPI terminal, Hackster](https://www.hackster.io/Himanshudada/esp32-upi-payment-terminal-with-razorpay-30e8ec) · [DIY ESP32 soundbox, CircuitDigest](https://circuitdigest.com/news/this-diy-esp32-soundbox-announces-real-upi-payments-in-about-2-seconds-no-merchant-account-needed)
