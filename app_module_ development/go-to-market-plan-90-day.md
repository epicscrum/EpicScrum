# Invoice Manager — 90-Day Low-Budget Go-To-Market Business Plan

**Status:** Drafted for Execution  
**Date:** 2026-11-20  
**Target Outcome:** R20,000/month Recurring Revenue (MRR) within 90 days  
**Pricing Source:** `https://invoicemanager.co.za/pricing` ([02-pricing-copy.constants.ts](../../Invoice-Manager/src/lib/constants/public/02-pricing-copy.constants.ts))  
**Companion Documents:**  
- [ecosystem-architecture-blueprint.md](./ecosystem-architecture-blueprint.md)  
- [gtm-communications-matrix.md](./gtm-communications-matrix.md)

---

## 1. Executive Summary & Revenue Target

Invoice Manager is positioned as the fast, South African Revenue Service (SARS)-compliant alternative to bloated, expensive accounting suites for South African trades, service businesses, consultants, and independent bookkeepers.

Rather than relying on expensive paid advertising, this 90-day Go-To-Market (GTM) plan pairs **high-leverage B2B2B partner channels** (bookkeepers and tax practitioners) with **founder-led WhatsApp concierge outreach**, **product-led viral loops inside the free Starter plan**, **high-intent SARS compliance free tools**, and **local SME community clinics**. Operating at a total cash spend of **R0–R3,500/month**, the plan reaches **~93 paying businesses (~R20,460 MRR)** by Day 90.

---

## 2. Pricing Structure & Unit Economics

Verified directly against `PRICING_COPY` in `Invoice-Manager`:

| Plan / Add-On | Price (ZAR) | Key Entitlements & Limits | Strategic Role |
| :--- | :--- | :--- | :--- |
| **Starter** | **R0** | 5 active clients, 5 invoices/month, 1 user login, SARS-compliant tax invoices | Zero-friction acquisition & viral PDF/email distribution |
| **Growth** *(Most Popular)* | **R149/mo** | Unlimited clients, unlimited invoices, 3 user logins | Core SME entry tier for non-VAT or manual-receipt businesses |
| **Add-On: Smart Mailer** | **R49/mo** | Branded email delivery for quotes & invoices with delivery tracking | High-margin upgrade for professional SMEs |
| **Add-On: Receipt Scanning & SARS VAT Claim** | **R99/mo** | OmniVision OCR extracts receipt line items & VAT automatically | Primary wedge for VAT-registered SMEs & bookkeepers |
| **Premium Bundle** | **R269/mo** | Unlimited clients & invoices, 5 user logins, Smart Mailer + Receipt Scanning & SARS VAT Claim included *(saves R28/mo vs à la carte)* | Anchor plan for VAT-registered SMEs (highest LTV) |
| **Annual Billing** | **Save 17%** | 2 months free across paid tiers | Upfront working capital injection & lower churn |

### Customer Volume Required to Hit R20,000 MRR

| Plan Mix Scenario | Blended ARPU | Paying Businesses Needed | Daily Pace (90 Days) |
| :--- | :--- | :--- | :--- |
| 100% Growth (`R149`) | R149/mo | **135 businesses** | ~1.50/day |
| Realistic Mix (50% Growth, 20% Growth + 1 add-on, 30% Premium) | ~R197/mo | **~102 businesses** | ~1.13/day |
| **Target Mix (Prioritise VAT-registered SMEs → Premium `R269`)** | **~R235/mo** | **~85 businesses** | **~0.94/day** |

*Note on Annual Cash Pull-Forward:* Converting just 20 Premium accounts onto the **17% Annual Plan** (R2,690/year) generates **R53,800** in immediate upfront cash to self-fund tools, search ads, and partner incentives.

---

## 3. Competitive Positioning (South Africa)

| Dimension | Sage Accounting / Xero | Word / Excel Templates | **Invoice Manager** |
| :--- | :--- | :--- | :--- |
| **Monthly Cost** | ~R350–R1,100/mo | R0 (high hidden admin cost) | **R0 Starter · R149 Growth · R269 Premium** |
| **Setup & Complexity** | Heavy chart-of-accounts onboarding | Manual numbering & broken formulas | **5-minute setup; 9-section Universal Layout** |
| **SARS Tax Invoice Rules** | Compliant, but complex | Frequently fails VAT/serial checks | **SARS-compliant out of the box** (Supplier/Recipient VAT, "TAX INVOICE", cent precision) |
| **VAT Receipt Capture** | Paid extra add-ons (Dext/Hubdoc) | Shoeboxes of faded thermal slips | **Built-in OmniVision Receipt Scanning & VAT Claim** |

**Core Positioning Statement:** *"Get paid faster with print-perfect SARS Tax Invoices and automatic VAT receipt capture—at 50–75% less than Sage or Xero, with none of the accounting bloat."*

---

## 4. The 5 Low-Budget Acquisition Channels

### Channel 1: Bookkeeper & Tax Practitioner Partner Channel (B2B2B Multiplier)
- **Target:** Independent SA bookkeepers, accounting technicians, and tax practitioners (SAIBA / CIBA / SAIT members) managing 15–50 SME clients each.
- **Why It Works:** Closing 5–8 partners multiplies outreach by 10× compared to chasing SMEs one-by-one. Bookkeepers lose hours every bi-monthly **SARS VAT201 cycle** chasing missing client invoices and typing faded petrol, Makro, and Builders Warehouse slips.
- **Low-Budget Offer (R0 upfront):**
  - Free Accountant/Partner seat + **20% recurring revenue share** (~R54/client/mo on Premium), **OR**
  - Wholesale bundle (e.g., 10 client licences for R1,990/mo that they bundle into their monthly client retainer).
- **Weekly Execution Cadence:**
  - Connect and message 10 independent SA bookkeepers/day on LinkedIn and practitioner directories with a 60-second Loom/screen-recording showing Receipt Scan → SARS VAT line-item extraction.
  - Run 1-on-1 onboarding calls to load their first 2 problem clients live.
- **90-Day Target:** 5 active partners × 8 client accounts = **40 paying businesses (~R8,500–R10,000 MRR)**.

### Channel 2: Product-Led Viral Loop Inside the Free `Starter` Plan (Zero CAC)
- **Target:** Every business owner receiving an invoice or quote from a `Starter (R0)` user.
- **Why It Works:** Every tax invoice or quote sent is a real commercial touchpoint delivered straight to another SA business's email or WhatsApp.
- **Execution:**
  - Add a clean, subtle footer on **Starter-plan** PDFs and emails: *"SARS-compliant tax invoice created free with invoicemanager.co.za"* (automatically removed on Growth/Premium as an upgrade incentive).
  - Prioritise a 1-tap **"Send via WhatsApp"** share flow for quotes and tax invoices (matching how SA trades actually send bills).
  - Add a **1-for-1 Referral Offer**: *"Invite a business you work with — when they subscribe, you both get 1 month of Growth or Premium free."*
- **90-Day Target:** Compounds across traffic from all other channels → **15–20 paying businesses (~R3,000–R4,000 MRR)**.

### Channel 3: Concierge WhatsApp Outreach to High-Volume SA Trades & Services (Zero Ad Spend)
- **Target:** Plumbers, electricians, solar installers, builders, mechanics, IT support providers, and digital agencies sending **10–40 quotes/invoices per month**.
- **Why It Works:** High-frequency senders hit the Starter 5-invoice monthly limit within Week 1 or Week 2, making the upgrade decision immediate and obvious.
- **Execution:**
  - Source 20 active local businesses/day via Google Maps, Kandua, Bark, and local SA business directories.
  - Send a personalised WhatsApp/LinkedIn message offering a **free 5-minute concierge setup**: *"Send me a photo or PDF of your current invoice — I'll set up your branded, SARS-compliant template in Invoice Manager free and show you how to snap fuel/supplier slips for VAT."*
  - Pitch the **17% Annual Discount (2 months free)** during onboarding to capture upfront cash.
- **90-Day Target:** 20 touches/day × 60 weekdays = 1,200 touches → ~10% trials (120) → ~25% paid = **30 paying businesses (~R5,500–R6,500 MRR)**.

### Channel 4: High-Intent SA Compliance Free Tools & Niche SEO (Compounding Inbound)
- **Target:** SA business owners and sole proprietors searching SARS compliance terms right ahead of month-end and VAT201 submission deadlines (25th of each month).
- **Execution:**
  - Publish 3 free, ungated mini-tools on `invoicemanager.co.za`, each ending with a 1-click *"Save & send this invoice free in Invoice Manager"* CTA:
    1. **Free SARS Tax Invoice Generator & 7-Point Compliance Checker**
    2. **South Africa 15% VAT Calculator** (VAT-inclusive ↔ VAT-exclusive + cent check)
    3. **Comparison Pages:** *"Invoice Manager vs. Sage / Xero for South African Small Businesses"* (R149–R269 vs R350–R1,100)
  - *Optional Micro-Budget Paid Test (R1,500–R2,500/mo):* Exact-match Google Search Ads strictly on `"SARS tax invoice template South Africa"`, `"cheap invoicing software South Africa"`, and `"Sage accounting alternative South Africa"`.
- **90-Day Target:** **15–20 paying businesses (~R3,000–R4,000 MRR)** + lasting organic search equity.

### Channel 5: Local Business Networks & "Ditch Excel/Sage in 10 Minutes" Micro-Workshops
- **Target:** South African SME Facebook groups, WhatsApp trade networks, and local BNI / Chamber of Commerce chapters.
- **Why It Works:** SME owners actively ask peers in these forums for affordable, non-bloated invoicing tools that satisfy corporate procurement and SARS.
- **Execution:**
  - Contribute helpful, non-spammy compliance checklists (e.g., *"7 fields SARS checks before allowing a VAT input claim"*) across 15–20 active SA SME/trade groups.
  - Visit 2–3 local BNI or Chamber chapters as a guest offering a 60-second VAT-receipt demo.
  - Host one **15-minute live weekly Zoom/WhatsApp clinic**: *"Quote-to-Paid + Automatic VAT Receipt Capture in 10 Minutes"* with a trackable group promo code (*"First 2 months of Receipt Scanning free on Growth"*).
- **90-Day Target:** **10–15 paying businesses (~R2,000–R3,000 MRR)**.

---

## 5. 90-Day Execution Roadmap, Budget & KPIs

### Monthly Ramp Forecast

| Month | Key Milestones & Activities | New Paying Accounts | Cumulative Paid | Est. MRR (~R220 blended ARPU) |
| :--- | :--- | :--- | :--- | :--- |
| **Month 1** *(Days 1–30)* | Fix Growth copy clarity & invoice #5 upgrade prompt; ship Starter viral PDF footer; launch Free SARS Checker + VAT Calc; begin 20/day WhatsApp concierge outreach; sign first 2 bookkeeper partners | +20 | 20 | **~R4,400** |
| **Month 2** *(Days 31–60)* | Scale to 5 active bookkeeper partners; launch 1-for-1 referral loop & WhatsApp invoice share; run 4 weekly 15-min live clinics; start R1,500–R2,500 exact-match Search Ad test | +35 | 55 | **~R12,100** |
| **Month 3** *(Days 61–90)* | Push bookkeeper client migrations ahead of SARS VAT201 deadline; double down on top-converting trade niches & comparison pages; convert Starter cohorts via annual 17% offer | +38 | **93** | **~R20,460** |

### Monthly Cash Budget (Ultra-Lean)

| Line Item | Monthly Budget (ZAR) | Notes |
| :--- | :--- | :--- |
| WhatsApp Business / LinkedIn outreach | **R0** | Founder-led organic outreach using existing accounts |
| 60-sec Loom / Demo videos & Free Tools | **R0–R500** | Hosted directly on existing `invoicemanager.co.za` Next.js site |
| Partner Commission Payouts | **R0 upfront** | Self-funded 20% recurring share paid only *after* collected MRR |
| Micro Exact-Match Google Search Ads *(Months 2–3)* | **R1,500–R2,500** | Strictly capped; pause any keyword above R250 CPA |
| BNI / Chamber Guest Visits & Clinic Misc | **R0–R500** | Virtual clinics R0; optional local chapter visitor fees |
| **Total Cash Budget** | **R500–R3,500/mo** | Cash-flow positive by Month 2 |

### Core Weekly KPIs to Track

1. **Outreach Volume:** 100 personalised SME touches/week + 50 bookkeeper touches/week.
2. **Activation Rate:** % of Starter signups creating **≥ 2 invoices within 7 days**.
3. **Cap-Hit Rate:** % of Starter users reaching **5 invoices/month** or clicking **Receipt Scanning**.
4. **Starter → Paid Conversion:** Target **≥ 25%** among users who hit the 5-invoice cap.
5. **Partner Activation:** Number of bookkeeper partners onboarding **≥ 3 paying clients** within 30 days.
6. **Monthly Logo Churn:** Target **< 4%/month** (mitigated via annual 17% lock-in and sticky client/product history).

---

## 6. Pre-Launch Product & Conversion Checklist (Before Traffic Push)

Two quick codebase fixes identified during audit of `Invoice-Manager` to prevent lost conversions on `https://invoicemanager.co.za/pricing`:

1. **Clarify Growth Plan Receipt Scanning Copy:**
   - In [02-pricing-copy.constants.ts](../../Invoice-Manager/src/lib/constants/public/02-pricing-copy.constants.ts#L42-L43), `plan_growth.feature_4` reads `"Smart Mailer add-on available"`, whereas `feature_5` reads `"Receipt Scanning & SARS VAT Claim"` without `"add-on available"`. Update `feature_5` to `"Receipt Scanning & SARS VAT Claim add-on available"` so prospects clearly see the R99/mo add-on distinction and VAT-registered SMEs gravitate cleanly to the **R269 Premium Bundle**.
2. **Frictionless Upgrade Trigger at Client #5 / Invoice #5 / Receipt Scan:**
   - Ensure users hitting Starter plan limits (5 clients, 5 invoices/mo, or tapping Receipt Scan) receive an inline, 1-click upgrade modal with South African-friendly checkout (Card / PayFast / Instant EFT / Ozow) and instant entitlement unlock.
3. **Starter Plan Viral Footer & WhatsApp Share:**
   - Enable the clean `"Created with invoicemanager.co.za"` footer on Starter PDFs/emails (suppressed on Growth/Premium) and surface a prominent **Share via WhatsApp** button alongside email dispatch.
