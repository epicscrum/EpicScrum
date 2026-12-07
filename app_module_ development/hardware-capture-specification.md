# Hardware & Physical Document Capture Specification (`@epicscrum/scan-bridge`)

**Status:** Draft Specification  
**Date:** 2026-11-20  
**Companion Documents:**  
- [ecosystem-architecture-blueprint.md](./ecosystem-architecture-blueprint.md)  
- [functional-scoping-apps-and-modules.md](./functional-scoping-apps-and-modules.md)  
- [go-to-market-plan-90-day.md](./go-to-market-plan-90-day.md)

---

## 1. Unified Capture Ecosystem: One Registration Standard, Three Hardware Tiers

Rather than building separate capture pipelines for desktop rigs, flatbed scanners, and mobile phones in the field, all three physical capture modes converge onto a **single two-part A4 registration standard** and a **single standalone npm module (`@epicscrum/scan-bridge`)** feeding `@epicscrum/document-capture` → `@epicscrum/omnivision-client`.

| Tier | Physical Hardware | Ideal User | Integration Mechanism |
| :--- | :--- | :--- | :--- |
| **1. Field Tier (Mobile Browser / PWA)** | **Two-Part A4 Matte Registration Mat / Branded Bakkie Clipboard** + Anti-Glare Cover Flap | Plumbers, electricians, solar installers, drivers, and mobile reps | Mobile rear camera (`getUserMedia` `facingMode: "environment"`) + 4-corner fiducial deskew |
| **2. Desk Tier (Option 1 — "OmniScan Desk Rig")** | **Flat-Pack Laser-Cut Copy Stand** + 2K/4K UVC Autofocus Webcam + 45° Diffused Side LEDs + **Same A4 Registration Bed** + Hinged 2mm Non-Glare Lid | Bookkeeper desks, SME reception/dispatch counters | Desktop USB UVC (`getUserMedia`) + auto-shutter on hand-exit + 4-corner crop |
| **3. Office Tier (Option 3 — "Flatbed Hot-Folder Bridge")** | **Canon CanoScan LiDE 300** or any existing BYO flatbed/MFP | High-volume bookkeeper offices with existing hardware | Browser File System Access API (`window.showDirectoryPicker()`) hot-folder watcher |

---

## 2. Shared Two-Part A4 Registration Mat & Optical Specification

Using the **exact same A4 matte base geometry and fiducial layout** inside both the Option 1 Desk Rig and the portable Field Mat means `@epicscrum/scan-bridge` uses **one shared computer-vision registration and perspective-unwarping pipeline**.

### 2.1 Base Mat Dimensions & Surface
- **Outer Board Size:** `330mm × 240mm` (provides clean margin around an A4 page so corner markers stay visible even when A4 invoices are placed on top).
- **Active A4 Zone:** `210mm × 297mm` *(oriented cleanly within the capture frame)* plus subtle recessed or silk-screened inner alignment guides for **80mm thermal till slips** (fuel/Makro/Builders slips) and business cards.
- **Colour & Finish:** **Matte Charcoal / Dark Slate Grey** (`~18%` neutral reflectance). High contrast against white thermal paper and light invoices without blowing out camera auto-exposure the way pure black or gloss white does.

### 2.2 Four Asymmetric Corner Fiducial Markers
- **Size & Placement:** Four `15mm × 15mm` high-contrast **white-on-charcoal ArUco / AprilTag-style binary markers** printed just outside the active A4 corner boundaries.
- **Asymmetric IDs (`TL`, `TR`, `BR`, `BL`):** Each corner carries a distinct binary ID so `@epicscrum/scan-bridge` automatically:
  1. Detects exact `0° / 90° / 180° / 270°` orientation (even if the user holds a clipboard sideways).
  2. Computes a **4-point homography matrix** to unwarp trapezoidal tilt back into a dead-flat rectangle.
  3. Measures effective output sharpness and rejects blurry frames before queuing into `@epicscrum/document-capture`.

### 2.3 Anti-Glare Flattening Cover
- **Desk Rig (Option 1):** Hinged **2mm Non-Glare / Anti-Reflective Matte Acrylic** (sourced locally from Maizey Plastics) with a front finger-lift tab. Keeps crumpled slips dead flat without specular mirror reflections.
- **Field Mat / Clipboard:** Hinged **0.5mm–1.0mm flexible anti-glare matte PET/PVC flap** attached along the top clip edge. Slides open with one thumb to trap crumpled slips flat against wind and curl inside a vehicle cab.

### 2.4 Mobile Shadow-Avoidance Advantage
When photographing a slip flat on a desk or dashboard, holding a phone directly overhead casts a dark phone shadow across the receipt. With the 4-corner fiducial mat, field users can comfortably tilt the phone at **15°–20° off-axis** (keeping shadows and overhead cab lights out of the frame), while the homography transform mathematically restores a true top-down scan.

---

## 3. Option 1 Hardware Design ("OmniScan Desk Rig") & BOM (ZAR)

### 3.1 Orthographic Design Layout

```text
               [ 2K / 4K UVC Autofocus Webcam ]   (Height: 300mm above bed, ~70° FOV)
                 /            |            \
        45° Diffused LED      |      45° Diffused LED   (USB 5V, 4500K, CRI >= 90, zero lens glare)
        [\\\\]                |                [////]
          |                   v                  |
          |        <-- Capture Cone -->          |
          |                                      |
          |   ================================== |  <-- Hinged 2mm Non-Glare Acrylic Lid
          |   [  Crumpled Thermal Slip / A4  ]   |      (finger-lift tab at front edge)
   +======+======================================+======+
   | [■]       Matte Charcoal A4 Scan Bed         [■]   |  330mm W x 240mm D (Removable Field Mat)
   | [■]    (4 Asymmetric ArUco Corner Markers)   [■]   |  (Single USB hub feeds Cam + LEDs)
   +====================================================+
```

**Optical & Lighting Guardrails:**
- **45° Side Lighting (Never Next to Lens):** Overhead LEDs beside the webcam reflect straight off the acrylic sheet into the lens. Mounting 4500K CRI≥90 diffused LED strips at 45° along the left and right support arms eliminates direct reflection while maximising contrast on faded thermal ink.
- **Minimum Sensor Resolution:** At least **2K (2560×1440)** or **8MP (4K)** autofocus with a **65°–78° undistorted FOV** (delivers **170–255 DPI** across A4 so 6pt thermal text remains crisp for OmniVision AI).

### 3.2 Bill of Materials (BOM) — Option 1 Desk Rig

| Component | Prototype Run (1–5 Units) | Small Batch (25–50 Units) |
| :--- | :--- | :--- |
| **Camera** | Ugreen CM778 2K Autofocus Webcam (~R1,200 retail) | Wholesale 8MP Sony IMX258 UVC Module (~R700 landed) |
| **Frame** | Local SA laser-cut 6mm matte-black acrylic / birch-ply flat-pack (~R350) | Batch laser-cut / powder-coated aluminium (~R250) |
| **Flattening Lid** | Maizey 2mm Non-Glare Acrylic + hinge (~R110) | Batch cut 2mm Non-Glare Acrylic + hinge (~R80) |
| **Lighting & Power** | 2× 5V 4500K diffused LED strips + mini USB splitter (~R150) | Integrated 2× 5V 4500K LED strips + single-cable USB hub (~R120) |
| **Estimated Unit Cost** | **~R1,810** | **~R1,150** |

### 3.3 Bill of Materials (BOM) — Portable Two-Part Field Mat / Bakkie Clipboard

| Component | Est. Cost (50-Unit Print/Cut Run) | Notes |
| :--- | :--- | :--- |
| **Rigid Matte Charcoal A4 Backing Board** | ~R45 – R75 | Screen-printed / UV-printed with 4 ArUco markers, slip guide lines, logo, and QR code to `/scan` |
| **Anti-Glare Matte PET/PVC Top Flap + Clip** | ~R35 – R85 | Hinged top spine / heavy-duty clip so receipts stay flat in wind or vehicle cabs |
| **Estimated Unit Cost** | **~R80 – R160** | Lightweight, flat-packable for cheap SA courier delivery |

---

## 4. Standalone Software Module Specification (`@epicscrum/scan-bridge`)

`@epicscrum/scan-bridge` is published as a standalone public `@epicscrum/*` npm package installed alongside `@epicscrum/document-capture` inside `Invoice-Manager`, `BillSplitter`, `ContactManager`, and any future client app.

### 4.1 Architecture & Data Flow

```mermaid
flowchart TD
    A["DesktopWebcamAdapter<br/>(UVC getUserMedia + Hand-Exit Auto-Shutter)"] --> D["Shared Fiducial & Homography Pipeline<br/>(<50KB JS/WASM Corner Detection + 4-Point Unwarp)"]
    B["MobileFieldMatAdapter<br/>(PWA Rear Camera + Live Corner Lock Overlay)"] --> D
    C["HotFolderAdapter<br/>(File System Access API showDirectoryPicker)"] --> E["@epicscrum/document-capture<br/>(HEIC Normalise, 1–5 Page Queue, SHA-256)"]
    D -->|"Deskewed, Cropped, Sharp Image Blob"| E
    E -->|"Validated Payload + Target Schema"| F["@epicscrum/omnivision-client<br/>(/api/v1/scan)"]
```

### 4.2 Three Capture Adapters & Mobile Strategy

1. **`DesktopWebcamAdapter`:**
   - Selects connected UVC camera (`2560×1440` or highest available resolution) via `navigator.mediaDevices.getUserMedia()`.
   - Monitors frame stability and fiducial visibility: once all 4 corner markers are visible and motion stops after the user withdraws their hand, auto-fires the shutter (~1 second per slip).
2. **`MobileFieldMatAdapter` (Mobile Browser PWA First):**
   - **Mobile Browser First, Not Native App Store Build:** Modern iOS Safari and Android Chrome natively support rear-camera `getUserMedia({ video: { facingMode: "environment" } })`. Avoiding an App Store install eliminates field-user drop-off and keeps `@epicscrum/scan-bridge` 100% web-portable across all apps (with optional Capacitor/native wrapper later only if background offline sync requires it).
   - **Lightweight Vision Engine (`<50KB`):** Use a compact pure-JS/tiny-WASM marker detector + 4-point homography matrix (avoiding multi-megabyte `opencv.js` bundles that hurt mobile load times).
   - **Guided UX:** Draws live corner indicators on canvas (turning green when all 4 markers lock) + auto-captures with subtle haptic vibration (`navigator.vibrate`) the moment focus and alignment pass.
3. **`HotFolderAdapter`:**
   - Uses `window.showDirectoryPicker()` (Chrome/Edge) to poll a user-selected local scanner inbox folder (e.g., Canon CanoScan LiDE 300 hardware button output).
   - Automatically ingests new JPG/PDF drops into `@epicscrum/document-capture` and moves processed files to a `Processed/` subfolder so slips are never double-queued.

---

## 5. Commercial Bundle Models & Phased Pilot Rollout

### 5.1 Commercial Tiers (ZAR)

| Offering | Outright Price | Subscription / Bundle Option | Target Buyer |
| :--- | :--- | :--- | :--- |
| **Field Mat / Branded Bakkie Clipboard** | **R199 – R249** *(or R0 promo)* | **Included free** on any **17% Annual Plan** signup (or Growth + Receipt Scanning promo) | Field trades, sole proprietors, WhatsApp onboarding converts |
| **Option 1: OmniScan Desk Rig** *(includes removable Field Mat)* | **R2,199 – R2,499** | **R349/mo × 12 months** (`R269` Premium + `R80/mo` hardware; reverts to `R269/mo` at Month 13, client owns rig) **OR Free Rig on 12-Month Prepaid Premium (R3,228 upfront)** | Bookkeeper desks, high-volume SME counters |
| **BYO Flatbed Hot-Folder Software** | **Included** | **Included free** in **Premium Bundle (R269/mo)** *(Canon LiDE 300 optional hardware bundle at ~R2,999 outright or R399/mo × 12)* | Bookkeepers with existing Canon/HP/Epson scanners |

### 5.2 Three-Step Lean Pilot (Zero Inventory Risk)
1. **Step 1 — Software Module First (`R0` hardware risk):** Build and publish `@epicscrum/scan-bridge` (`DesktopWebcamAdapter`, `MobileFieldMatAdapter`, `HotFolderAdapter` + printable PDF version of the A4 registration mat so early adopters can test immediately on normal paper).
2. **Step 2 — Micro Pilot Batch:** Produce **20 Field Mats/Clipboards** + **3–5 Option 1 Desk Rig prototypes** (Ugreen 2K CM778 + local SA laser cut + Maizey non-glare acrylic) and place them with the **first 5 Bookkeeper Partners** and **15 active tradespeople** on 12-month commitments.
3. **Step 3 — Scale Batch Procurement:** Once field telemetry confirms OCR first-pass success rate (`flaggedForReview` drop) and sub-2-second desk capture speed, commit to 25–50 unit batch pricing on wholesale 8MP Sony IMX258 UVC modules (`~R1,150/unit` landed).
