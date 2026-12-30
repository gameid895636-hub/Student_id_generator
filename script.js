/* ==========================================================================
   IDForge – Student ID Card Generator (Vanilla JS + HTML5 Canvas)
   All processing runs locally in the browser. Zero backend required.
   ========================================================================== */

(function () {
  "use strict";

  // -------------------------------------------------------------------------
  // 1. Constants, Themes & Default Data
  // -------------------------------------------------------------------------
  const CARD_DIMS = {
    portrait: { w: 638, h: 1011, mmW: 54, mmH: 85.6 },
    landscape: { w: 1011, h: 638, mmW: 85.6, mmH: 54 },
  };

  const THEMES = {
    "navy-gold": { primary: "#132b45", secondary: "#1d7a96", accent: "#d4a024", soft: "#eef5f9" },
    "royal-blue": { primary: "#1d3a8a", secondary: "#2563eb", accent: "#f59e0b", soft: "#eff6ff" },
    emerald: { primary: "#0f4c3a", secondary: "#15803d", accent: "#d9a441", soft: "#ecfdf5" },
    crimson: { primary: "#6b1d2f", secondary: "#9f1239", accent: "#e0b054", soft: "#fff1f2" },
    slate: { primary: "#1e293b", secondary: "#0284c7", accent: "#94a3b8", soft: "#f1f5f9" },
    indigo: { primary: "#2e1065", secondary: "#4f46e5", accent: "#eab308", soft: "#eef2ff" },
  };

  const DEFAULT_DATA = {
    institutionName: "METROPOLIS UNIVERSITY",
    studentName: "Emily Watson",
    studentId: "MU-2026-4891",
    department: "Computer Science",
    batch: "2024-2028",
    dob: "2005-08-14",
    bloodGroup: "O+",
    validUntil: "June 2028",
    email: "emily.watson@metropolis.edu",
    phone: "+1 (555) 239-4810",
  };

  const DEMO_BULK_STUDENTS = [
    {
      institutionName: "METROPOLIS UNIVERSITY",
      studentName: "Emily Watson",
      studentId: "MU-2026-4891",
      department: "Computer Science",
      batch: "2024-2028",
      bloodGroup: "O+",
      validUntil: "June 2028",
      dob: "2005-08-14",
      email: "emily.watson@metropolis.edu",
      phone: "+1 (555) 239-4810",
    },
    {
      institutionName: "METROPOLIS UNIVERSITY",
      studentName: "Liam Patel",
      studentId: "MU-2026-4892",
      department: "Mechanical Eng.",
      batch: "2024-2028",
      bloodGroup: "A+",
      validUntil: "June 2028",
      dob: "2005-03-22",
      email: "liam.patel@metropolis.edu",
      phone: "+1 (555) 239-4811",
    },
    {
      institutionName: "METROPOLIS UNIVERSITY",
      studentName: "Sophia Martinez",
      studentId: "MU-2026-4893",
      department: "Data Science",
      batch: "2025-2029",
      bloodGroup: "B+",
      validUntil: "June 2029",
      dob: "2006-11-09",
      email: "sophia.m@metropolis.edu",
      phone: "+1 (555) 239-4812",
    },
    {
      institutionName: "METROPOLIS UNIVERSITY",
      studentName: "Noah Kim",
      studentId: "MU-2026-4894",
      department: "Electrical Eng.",
      batch: "2023-2027",
      bloodGroup: "AB+",
      validUntil: "June 2027",
      dob: "2004-06-18",
      email: "noah.kim@metropolis.edu",
      phone: "+1 (555) 239-4813",
    },
    {
      institutionName: "METROPOLIS UNIVERSITY",
      studentName: "Ava Robinson",
      studentId: "MU-2026-4895",
      department: "Architecture",
      batch: "2024-2029",
      bloodGroup: "O-",
      validUntil: "June 2029",
      dob: "2005-01-30",
      email: "ava.robinson@metropolis.edu",
      phone: "+1 (555) 239-4814",
    },
    {
      institutionName: "METROPOLIS UNIVERSITY",
      studentName: "Ethan Brooks",
      studentId: "MU-2026-4896",
      department: "Biotechnology",
      batch: "2025-2029",
      bloodGroup: "A-",
      validUntil: "June 2029",
      dob: "2006-09-05",
      email: "ethan.brooks@metropolis.edu",
      phone: "+1 (555) 239-4815",
    },
  ];

  // -------------------------------------------------------------------------
  // 2. Application State
  // -------------------------------------------------------------------------
  const state = {
    mode: "single", // "single" | "bulk"
    template: "modern", // "modern" | "corporate" | "minimal" | "premium"
    orientation: "portrait", // "portrait" | "landscape"
    side: "front", // "front" | "back"
    themeKey: "navy-gold",
    customPrimary: null,
    showQr: true,
    showBarcode: true,
    showWatermark: true,
    student: { ...DEFAULT_DATA },
    images: {
      photo: null,
      photoSrc: "assets/default-student.png",
      logo: null,
      logoSrc: "assets/logo.png",
      signature: null,
      signatureSrc: null,
    },
    bulkRecords: [],
  };

  // -------------------------------------------------------------------------
  // 3. DOM References
  // -------------------------------------------------------------------------
  const el = {
    canvas: document.getElementById("idCardCanvas"),
    cardFrame: document.getElementById("cardFrame"),
    specTopLabel: document.getElementById("specTopLabel"),
    specSideLabel: document.getElementById("specSideLabel"),
    orientationStatus: document.getElementById("orientationStatus"),
    validationBanner: document.getElementById("validationBanner"),
    breadcrumbCurrent: document.getElementById("breadcrumbCurrent"),

    tabSingleCard: document.getElementById("tabSingleCard"),
    tabBulkCsv: document.getElementById("tabBulkCsv"),
    singleFormContainer: document.getElementById("singleFormContainer"),
    bulkSidebarInfo: document.getElementById("bulkSidebarInfo"),
    singlePreviewView: document.getElementById("singlePreviewView"),
    bulkPreviewView: document.getElementById("bulkPreviewView"),

    cardSideToggle: document.getElementById("cardSideToggle"),
    labelFront: document.getElementById("labelFront"),
    labelBack: document.getElementById("labelBack"),
    orientationToggleBtn: document.getElementById("orientationToggleBtn"),

    templateGrid: document.getElementById("templateGrid"),
    themeSwatches: document.getElementById("themeSwatches"),
    customPrimaryColor: document.getElementById("customPrimaryColor"),

    idForm: document.getElementById("idForm"),
    photoUpload: document.getElementById("photoUpload"),
    photoPreviewThumb: document.getElementById("photoPreviewThumb"),
    signatureUpload: document.getElementById("signatureUpload"),
    sigPreviewIcon: document.getElementById("sigPreviewIcon"),
    sigUploadLabel: document.getElementById("sigUploadLabel"),
    logoUpload: document.getElementById("logoUpload"),
    logoPreviewThumb: document.getElementById("logoPreviewThumb"),

    toggleBothCodes: document.getElementById("toggleBothCodes"),
    toggleWatermark: document.getElementById("toggleWatermark"),
    toggleQrCode: document.getElementById("toggleQrCode"),
    toggleBarcode: document.getElementById("toggleBarcode"),

    exportPdfBtn: document.getElementById("exportPdfBtn"),
    exportPngBtn: document.getElementById("exportPngBtn"),
    exportJpgBtn: document.getElementById("exportJpgBtn"),
    exportSvgBtn: document.getElementById("exportSvgBtn"),
    bulkPrintSheetBtn: document.getElementById("bulkPrintSheetBtn"),
    downloadCardBtn: document.getElementById("downloadCardBtn"),
    printCardBtn: document.getElementById("printCardBtn"),
    resetFormBtn: document.getElementById("resetFormBtn"),

    csvFileInput: document.getElementById("csvFileInput"),
    csvDropzone: document.getElementById("csvDropzone"),
    downloadSampleCsvBtn: document.getElementById("downloadSampleCsvBtn"),
    loadDemoBulkBtn: document.getElementById("loadDemoBulkBtn"),
    bulkExportPdfBtn: document.getElementById("bulkExportPdfBtn"),
    clearBulkBtn: document.getElementById("clearBulkBtn"),
    bulkSummary: document.getElementById("bulkSummary"),
    bulkCountLabel: document.getElementById("bulkCountLabel"),
    bulkEmptyState: document.getElementById("bulkEmptyState"),
    bulkGrid: document.getElementById("bulkGrid"),
    bulkSubtext: document.getElementById("bulkSubtext"),

    printFrontImg: document.getElementById("printFrontImg"),
    printBackImg: document.getElementById("printBackImg"),

    infoModal: document.getElementById("infoModal"),
    helpInfoBtn: document.getElementById("helpInfoBtn"),
    closeInfoModal: document.getElementById("closeInfoModal"),
    okInfoModal: document.getElementById("okInfoModal"),

    toastStack: document.getElementById("toastStack"),
  };

  // -------------------------------------------------------------------------
  // 4. Utility Helpers
  // -------------------------------------------------------------------------
  function getActiveTheme() {
    if (state.customPrimary) {
      return {
        primary: state.customPrimary,
        secondary: shadeHex(state.customPrimary, 28),
        accent: "#d4a024",
        soft: "#f2f5f9",
      };
    }
    return THEMES[state.themeKey] || THEMES["navy-gold"];
  }

  function shadeHex(hex, percent) {
    const clean = hex.replace("#", "");
    if (clean.length !== 6) return "#1d7a96";
    const num = parseInt(clean, 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + Math.round(2.55 * percent)));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + Math.round(2.55 * percent)));
    const b = Math.min(255, Math.max(0, (num & 0x0000ff) + Math.round(2.55 * percent)));
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    el.toastStack.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  }

  function sanitizeFilename(text) {
    return (text || "student-id")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "student-id";
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function formatDisplayDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso + "T00:00:00");
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "2-digit" });
  }

  function buildQrPayload(data) {
    return [
      `INST: ${data.institutionName || ""}`,
      `NAME: ${data.studentName || ""}`,
      `ID: ${data.studentId || ""}`,
      `DEPT: ${data.department || ""}`,
      `BATCH: ${data.batch || ""}`,
      `BLOOD: ${data.bloodGroup || ""}`,
      `VALID: ${data.validUntil || ""}`,
      data.email ? `EMAIL: ${data.email}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  // -------------------------------------------------------------------------
  // 5. Form Validation
  // -------------------------------------------------------------------------
  function validateForm() {
    const errors = {};
    const fields = {
      institutionName: document.getElementById("institutionName"),
      studentName: document.getElementById("studentName"),
      studentId: document.getElementById("studentId"),
      department: document.getElementById("department"),
      validUntil: document.getElementById("validUntil"),
      email: document.getElementById("email"),
      phone: document.getElementById("phone"),
    };

    const reqKeys = [
      ["institutionName", "Institution name is required"],
      ["studentName", "Student name is required"],
      ["studentId", "Student ID is required"],
      ["department", "Department is required"],
      ["validUntil", "Validity date is required"],
    ];

    reqKeys.forEach(([key, msg]) => {
      const val = (fields[key].value || "").trim();
      if (!val) errors[key] = msg;
    });

    const emailVal = (fields.email.value || "").trim();
    if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      errors.email = "Enter a valid email address";
    }

    const phoneVal = (fields.phone.value || "").trim();
    if (phoneVal && !/^[+\d()\s-]{7,22}$/.test(phoneVal)) {
      errors.phone = "Enter a valid phone number";
    }

    Object.keys(fields).forEach((key) => {
      const errEl = document.getElementById(`err-${key}`);
      if (errors[key]) {
        fields[key].classList.add("invalid");
        if (errEl) errEl.textContent = errors[key];
      } else {
        fields[key].classList.remove("invalid");
        if (errEl) errEl.textContent = "";
      }
    });

    const errList = Object.values(errors);
    if (errList.length > 0) {
      el.validationBanner.textContent = `Please fix ${errList.length} required field(s): ${errList[0]}`;
      el.validationBanner.classList.remove("hidden");
      return false;
    }
    el.validationBanner.classList.add("hidden");
    return true;
  }

  // -------------------------------------------------------------------------
  // 6. Canvas Drawing Primitives
  // -------------------------------------------------------------------------
  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawCoverImage(ctx, img, x, y, w, h, r = 0) {
    ctx.save();
    if (r > 0) {
      roundRectPath(ctx, x, y, w, h, r);
      ctx.clip();
    } else {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
    }
    if (img && img.naturalWidth > 0) {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = w / h;
      let sw, sh, sx, sy;
      if (imgRatio > boxRatio) {
        sh = img.naturalHeight;
        sw = sh * boxRatio;
        sx = (img.naturalWidth - sw) / 2;
        sy = 0;
      } else {
        sw = img.naturalWidth;
        sh = sw / boxRatio;
        sx = 0;
        sy = (img.naturalHeight - sh) * 0.15; // bias slightly toward face
      }
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    } else {
      // Clean placeholder avatar silhouette
      ctx.fillStyle = "#e6ecf3";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#94a3b8";
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h * 0.36, w * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h * 0.88, w * 0.36, h * 0.28, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCrestFallback(ctx, cx, cy, size, accentColor, fillColor) {
    ctx.save();
    ctx.translate(cx, cy);
    const s = size / 100;
    ctx.scale(s, s);
    // Shield
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(30, -30);
    ctx.quadraticCurveTo(32, 12, 0, 38);
    ctx.quadraticCurveTo(-32, 12, -30, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner book lines
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.lineTo(0, -2);
    ctx.lineTo(14, -8);
    ctx.lineTo(14, 12);
    ctx.lineTo(0, 18);
    ctx.lineTo(-14, 12);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, 18);
    ctx.stroke();
    ctx.restore();
  }

  function drawDefaultSignature(ctx, cx, cy, w, h, color) {
    ctx.save();
    ctx.strokeStyle = color || "#1e293b";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const x0 = cx - w / 2;
    const y0 = cy + h * 0.15;
    ctx.beginPath();
    ctx.moveTo(x0 + w * 0.08, y0);
    ctx.bezierCurveTo(x0 + w * 0.22, y0 - h * 0.9, x0 + w * 0.28, y0 - h * 0.65, x0 + w * 0.34, y0 + h * 0.12);
    ctx.moveTo(x0 + w * 0.16, y0 - h * 0.22);
    ctx.quadraticCurveTo(x0 + w * 0.3, y0 - h * 0.3, x0 + w * 0.42, y0 - h * 0.14);
    ctx.moveTo(x0 + w * 0.44, y0 + h * 0.05);
    ctx.bezierCurveTo(x0 + w * 0.5, y0 - h * 0.5, x0 + w * 0.54, y0 + h * 0.3, x0 + w * 0.6, y0 - h * 0.18);
    ctx.bezierCurveTo(x0 + w * 0.66, y0 - h * 0.34, x0 + w * 0.72, y0 + h * 0.05, x0 + w * 0.88, y0 - h * 0.08);
    ctx.stroke();
    ctx.restore();
  }

  function drawSignatureBlock(ctx, img, cx, y, w, h, label, color) {
    if (img && img.naturalWidth > 0) {
      const ratio = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * ratio;
      const dh = img.naturalHeight * ratio;
      ctx.drawImage(img, cx - dw / 2, y + h - dh - 14, dw, dh);
    } else {
      drawDefaultSignature(ctx, cx, y + h * 0.42, w * 0.78, h * 0.65, "#162436");
    }
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.52, y + h - 8);
    ctx.lineTo(cx + w * 0.52, y + h - 8);
    ctx.stroke();

    ctx.fillStyle = color || "#475569";
    ctx.font = "600 15px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(label || "Authorized Signature", cx, y + h - 2);
  }

  function drawBarcode(ctx, value, x, y, w, h, lineColor) {
    const cleanVal = (value || "ID-000000").toString().trim() || "ID-000000";
    if (typeof window.JsBarcode === "function") {
      try {
        const tmp = document.createElement("canvas");
        window.JsBarcode(tmp, cleanVal, {
          format: "CODE128",
          displayValue: false,
          margin: 0,
          width: 2,
          height: Math.max(40, Math.round(h)),
          lineColor: lineColor || "#111827",
          background: "transparent",
        });
        ctx.drawImage(tmp, x, y, w, h);
        return;
      } catch (e) {
        // fallback below
      }
    }
    // Simple deterministic fallback bars
    ctx.fillStyle = lineColor || "#111827";
    let cx = x;
    let seed = 0;
    for (let i = 0; i < cleanVal.length; i++) seed += cleanVal.charCodeAt(i) * (i + 3);
    while (cx < x + w - 3) {
      const bw = ((seed + cx) % 4) + 1.5;
      if (((seed + Math.floor(cx)) % 2) === 0) {
        ctx.fillRect(cx, y, Math.min(bw, x + w - cx), h);
      }
      cx += bw + 2.5;
    }
  }

  function drawQrCode(ctx, payload, x, y, size, color) {
    if (typeof window.qrcode !== "function") {
      ctx.strokeStyle = "#94a3b8";
      ctx.strokeRect(x, y, size, size);
      ctx.fillStyle = "#64748b";
      ctx.font = "600 12px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("QR", x + size / 2, y + size / 2);
      return;
    }
    try {
      const qr = window.qrcode(0, "M");
      qr.addData(payload || "IDForge");
      qr.make();
      const count = qr.getModuleCount();
      const cell = size / count;
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 3, y - 3, size + 6, size + 6);
      ctx.fillStyle = color || "#0f172a";
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            ctx.fillRect(
              Math.floor(x + c * cell),
              Math.floor(y + r * cell),
              Math.ceil(cell),
              Math.ceil(cell)
            );
          }
        }
      }
      ctx.restore();
    } catch (e) {
      // ignore oversized payload safely
    }
  }

  function drawSecurityWatermark(ctx, w, h, institution, theme) {
    ctx.save();
    ctx.globalAlpha = 0.045;
    ctx.fillStyle = theme.primary;
    ctx.font = "700 18px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const word = (institution || "OFFICIAL ID").toUpperCase();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.48);
    for (let y = -h; y <= h; y += 92) {
      for (let x = -w; x <= w; x += 260) {
        ctx.fillText(word, x + ((y / 92) % 2 === 0 ? 0 : 130), y);
      }
    }
    ctx.restore();

    // Iridescent Hologram Seal (bottom-right subtle badge)
    const hx = w - 62;
    const hy = h - 72;
    const hr = 28;
    ctx.save();
    const grad = ctx.createLinearGradient(hx - hr, hy - hr, hx + hr, hy + hr);
    grad.addColorStop(0, "rgba(212, 160, 36, 0.28)");
    grad.addColorStop(0.35, "rgba(56, 189, 248, 0.28)");
    grad.addColorStop(0.68, "rgba(167, 139, 250, 0.26)");
    grad.addColorStop(1, "rgba(52, 211, 153, 0.28)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(hx, hy, hr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(212, 160, 36, 0.48)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(hx, hy, hr - 6, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "rgba(19, 43, 69, 0.45)";
    ctx.font = "800 8px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("OFFICIAL", hx, hy - 4);
    ctx.fillText("VALID", hx, hy + 5);
    ctx.restore();
  }

  function wrapLines(ctx, text, maxWidth, maxLines = 2) {
    const words = (text || "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [""];
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = current + " " + words[i];
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
        if (lines.length === maxLines - 1) {
          current = words.slice(i).join(" ");
          break;
        }
      }
    }
    lines.push(current);
    return lines.slice(0, maxLines);
  }

  function drawMetaRows(ctx, rows, x, y, labelWidth, maxValWidth, rowGap, labelColor, valColor, fontSize) {
    ctx.textBaseline = "top";
    rows.forEach(([lbl, val], idx) => {
      const ry = y + idx * rowGap;
      ctx.textAlign = "left";
      ctx.fillStyle = labelColor;
      ctx.font = `600 ${fontSize}px Inter, sans-serif`;
      ctx.fillText(lbl, x, ry);

      ctx.fillStyle = valColor;
      ctx.font = `700 ${fontSize}px Inter, sans-serif`;
      let displayVal = (val || "—").toString();
      while (displayVal.length > 4 && ctx.measureText(displayVal).width > maxValWidth) {
        displayVal = displayVal.slice(0, -1);
      }
      if (displayVal !== (val || "—").toString()) displayVal += "…";
      ctx.fillText(displayVal, x + labelWidth, ry);
    });
  }

  function drawCodesRow(ctx, data, x, y, w, h, opts, theme) {
    const qrSize = Math.min(h, 108);
    const showBarcode = opts.showBarcode;
    const showQr = opts.showQr;
    if (showBarcode && showQr) {
      const bcW = w - qrSize - 24;
      drawBarcode(ctx, data.studentId, x, y + 6, bcW, h - 12, "#0f172a");
      drawQrCode(ctx, buildQrPayload(data), x + w - qrSize, y + (h - qrSize) / 2, qrSize, theme.primary);
    } else if (showBarcode) {
      drawBarcode(ctx, data.studentId, x + 16, y + 8, w - 32, h - 16, "#0f172a");
    } else if (showQr) {
      drawQrCode(ctx, buildQrPayload(data), x + (w - qrSize) / 2, y + (h - qrSize) / 2, qrSize, theme.primary);
    }
  }

  function drawLogoAt(ctx, logoImg, x, y, size, theme) {
    if (logoImg && logoImg.naturalWidth > 0) {
      ctx.save();
      roundRectPath(ctx, x, y, size, size, size * 0.16);
      ctx.clip();
      ctx.drawImage(logoImg, x, y, size, size);
      ctx.restore();
    } else {
      drawCrestFallback(ctx, x + size / 2, y + size / 2, size, theme.accent, theme.primary);
    }
  }

  // -------------------------------------------------------------------------
  // 7. Front Card Templates (Portrait + Landscape)
  // -------------------------------------------------------------------------
  function drawFrontPortrait(ctx, w, h, data, opts, theme, imgs) {
    const tpl = opts.template;
    const inst = (data.institutionName || "METROPOLIS UNIVERSITY").toUpperCase();
    const fullName = (data.studentName || "STUDENT NAME").toUpperCase();
    const metaRows = [
      ["Student ID:", data.studentId],
      ["Department:", data.department],
      ["Batch:", data.batch],
      ["Blood Group:", data.bloodGroup],
      ["Valid Until:", data.validUntil],
    ];

    // Base white card
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    if (tpl === "modern") {
      // Top Deep Navy Header
      ctx.fillStyle = theme.primary;
      ctx.fillRect(0, 0, w, 250);

      // Diagonal Teal & Gold Chevrons framing photo
      ctx.beginPath();
      ctx.moveTo(0, 212);
      ctx.lineTo(w / 2, 336);
      ctx.lineTo(w, 212);
      ctx.lineTo(w, 290);
      ctx.lineTo(w / 2, 410);
      ctx.lineTo(0, 290);
      ctx.closePath();
      ctx.fillStyle = theme.secondary;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, 232);
      ctx.lineTo(w / 2, 355);
      ctx.lineTo(w, 232);
      ctx.lineTo(w, 256);
      ctx.lineTo(w / 2, 378);
      ctx.lineTo(0, 256);
      ctx.closePath();
      ctx.fillStyle = theme.accent;
      ctx.fill();

      // Logo + Institution Wordmark
      drawLogoAt(ctx, imgs.logo, 74, 48, 108, theme);
      ctx.fillStyle = "#ffffff";
      ctx.font = '700 32px "Playfair Display", Georgia, serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const lines = wrapLines(ctx, inst, 360, 2);
      const startY = lines.length === 1 ? 102 : 84;
      lines.forEach((line, i) => ctx.fillText(line, 200, startY + i * 38));

      // Centered Photo Frame
      const pw = 216, ph = 246;
      const px = (w - pw) / 2, py = 200;
      ctx.save();
      ctx.shadowColor = "rgba(15, 34, 56, 0.22)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = "#ffffff";
      roundRectPath(ctx, px - 8, py - 8, pw + 16, ph + 16, 12);
      ctx.fill();
      ctx.restore();
      drawCoverImage(ctx, imgs.photo, px, py, pw, ph, 8);

      // Student Name
      ctx.fillStyle = theme.primary;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "800 40px Inter, sans-serif";
      const nameLines = wrapLines(ctx, fullName, w - 72, 2);
      nameLines.forEach((ln, i) => ctx.fillText(ln, w / 2, 482 + i * 44));
      const metaY = nameLines.length > 1 ? 580 : 545;

      // Metadata Table
      drawMetaRows(ctx, metaRows, 74, metaY, 178, 330, 34, "#334155", "#0f172a", 23);

      // Barcode & QR Code
      const codeY = 735;
      if (opts.showBarcode || opts.showQr) {
        drawCodesRow(ctx, data, 58, codeY, w - 116, 98, opts, theme);
      }

      // Signature
      drawSignatureBlock(ctx, imgs.signature, w / 2, 856, 260, 82, "Authorized Signature", "#475569");

      // Bottom Footer Strip
      ctx.fillStyle = theme.primary;
      ctx.fillRect(0, h - 30, w, 30);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(0, h - 34, w, 4);
    } else if (tpl === "corporate") {
      // Sleek left rail + angled header
      ctx.fillStyle = theme.primary;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, 210);
      ctx.lineTo(0, 290);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.secondary;
      ctx.fillRect(0, 0, 24, h);
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.moveTo(24, 286);
      ctx.lineTo(w, 206);
      ctx.lineTo(w, 224);
      ctx.lineTo(24, 304);
      ctx.closePath();
      ctx.fill();

      drawLogoAt(ctx, imgs.logo, 52, 44, 78, theme);
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = "800 24px Inter, sans-serif";
      const lines = wrapLines(ctx, inst, 440, 2);
      lines.forEach((ln, i) => ctx.fillText(ln, 146, 52 + i * 28));
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.font = "600 14px Inter, sans-serif";
      ctx.fillText("STUDENT IDENTITY PASS", 146, lines.length > 1 ? 114 : 92);

      // Circular-rounded portrait offset nicely
      const pw = 210, ph = 236;
      const px = (w - pw) / 2, py = 186;
      ctx.fillStyle = "#ffffff";
      roundRectPath(ctx, px - 8, py - 8, pw + 16, ph + 16, 20);
      ctx.fill();
      drawCoverImage(ctx, imgs.photo, px, py, pw, ph, 14);
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 4;
      roundRectPath(ctx, px, py, pw, ph, 14);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "800 36px Inter, sans-serif";
      ctx.fillText(fullName, w / 2, 446);

      // Role pill
      ctx.fillStyle = theme.secondary;
      roundRectPath(ctx, w / 2 - 96, 492, 192, 32, 16);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 15px Inter, sans-serif";
      ctx.textBaseline = "middle";
      ctx.fillText("STUDENT ID CARD", w / 2, 508);

      // Carded info box
      ctx.fillStyle = "#f4f7fb";
      roundRectPath(ctx, 56, 548, w - 112, 182, 14);
      ctx.fill();
      drawMetaRows(ctx, metaRows, 84, 568, 170, 290, 31, "#475569", theme.primary, 21);

      if (opts.showBarcode || opts.showQr) {
        drawCodesRow(ctx, data, 58, 756, w - 116, 94, opts, theme);
      }

      drawSignatureBlock(ctx, imgs.signature, w / 2, 872, 250, 76, "Registrar Signature", "#475569");
      ctx.fillStyle = theme.primary;
      ctx.fillRect(0, h - 22, w, 22);
    } else if (tpl === "minimal") {
      // Minimal White editorial card
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);

      // Thin top accent bar
      ctx.fillStyle = theme.primary;
      ctx.fillRect(0, 0, w, 16);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(0, 16, w * 0.4, 5);

      // Centered header
      drawLogoAt(ctx, imgs.logo, w / 2 - 40, 46, 80, theme);
      ctx.fillStyle = theme.primary;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "800 24px Inter, sans-serif";
      wrapLines(ctx, inst, w - 80, 2).forEach((ln, i) => ctx.fillText(ln, w / 2, 138 + i * 28));

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(72, 200);
      ctx.lineTo(w - 72, 200);
      ctx.stroke();

      // Photo with thin crisp border
      const pw = 212, ph = 240;
      const px = (w - pw) / 2, py = 228;
      drawCoverImage(ctx, imgs.photo, px, py, pw, ph, 12);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      roundRectPath(ctx, px, py, pw, ph, 12);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 36px Inter, sans-serif";
      ctx.fillText(fullName, w / 2, 492);
      ctx.fillStyle = theme.secondary;
      ctx.font = "600 20px Inter, sans-serif";
      ctx.fillText(data.department || "Department", w / 2, 536);

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(72, 578);
      ctx.lineTo(w - 72, 578);
      ctx.stroke();

      drawMetaRows(ctx, metaRows, 76, 598, 178, 320, 32, "#64748b", "#0f172a", 21);

      if (opts.showBarcode || opts.showQr) {
        drawCodesRow(ctx, data, 64, 770, w - 128, 86, opts, theme);
      }
      drawSignatureBlock(ctx, imgs.signature, w / 2, 874, 240, 74, "Authorized Signature", "#64748b");
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
    } else {
      // Premium Blue & Gold Prestige Card
      const grad = ctx.createLinearGradient(0, 0, w, 340);
      grad.addColorStop(0, shadeHex(theme.primary, -10));
      grad.addColorStop(1, theme.primary);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, 340);

      // Subtle diamond gold crest lines inside header
      ctx.save();
      ctx.strokeStyle = "rgba(212, 160, 36, 0.16)";
      ctx.lineWidth = 2;
      ctx.strokeRect(22, 22, w - 44, h - 44);
      ctx.restore();

      // Gold double separator
      ctx.fillStyle = theme.accent;
      ctx.fillRect(0, 336, w, 8);
      ctx.fillStyle = shadeHex(theme.accent, 22);
      ctx.fillRect(0, 344, w, 3);

      drawLogoAt(ctx, imgs.logo, w / 2 - 48, 36, 96, theme);
      ctx.fillStyle = "#f8e2a0";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = '700 28px "Playfair Display", Georgia, serif';
      wrapLines(ctx, inst, w - 88, 2).forEach((ln, i) => ctx.fillText(ln, w / 2, 146 + i * 32));

      // Portrait centered across the gold horizon
      const pw = 210, ph = 242;
      const px = (w - pw) / 2, py = 216;
      ctx.fillStyle = theme.accent;
      roundRectPath(ctx, px - 6, py - 6, pw + 12, ph + 12, 14);
      ctx.fill();
      drawCoverImage(ctx, imgs.photo, px, py, pw, ph, 10);

      ctx.fillStyle = theme.primary;
      ctx.font = "800 38px Inter, sans-serif";
      ctx.fillText(fullName, w / 2, 480);

      // Gold badge for Student ID
      ctx.fillStyle = theme.primary;
      roundRectPath(ctx, w / 2 - 135, 530, 270, 38, 8);
      ctx.fill();
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#f8e2a0";
      ctx.font = "700 18px Inter, sans-serif";
      ctx.textBaseline = "middle";
      ctx.fillText(`ID: ${data.studentId || "—"}`, w / 2, 549);

      const premiumRows = [
        ["Department:", data.department],
        ["Batch:", data.batch],
        ["Blood Group:", data.bloodGroup],
        ["Valid Until:", data.validUntil],
      ];
      drawMetaRows(ctx, premiumRows, 76, 594, 178, 320, 34, "#475569", theme.primary, 22);

      if (opts.showBarcode || opts.showQr) {
        drawCodesRow(ctx, data, 60, 746, w - 120, 96, opts, theme);
      }
      drawSignatureBlock(ctx, imgs.signature, w / 2, 862, 260, 78, "Authorized Signature", theme.primary);

      ctx.fillStyle = theme.primary;
      ctx.fillRect(0, h - 26, w, 26);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(0, h - 30, w, 4);
    }

    if (opts.showWatermark) {
      drawSecurityWatermark(ctx, w, h, inst, theme);
    }
  }

  function drawFrontLandscape(ctx, w, h, data, opts, theme, imgs) {
    const tpl = opts.template;
    const inst = (data.institutionName || "METROPOLIS UNIVERSITY").toUpperCase();
    const fullName = (data.studentName || "STUDENT NAME").toUpperCase();
    const metaRows = [
      ["Student ID:", data.studentId],
      ["Department:", data.department],
      ["Batch:", data.batch],
      ["Blood Group:", data.bloodGroup],
      ["Valid Until:", data.validUntil],
    ];

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    // Header banner
    const hdrH = tpl === "minimal" ? 118 : 138;
    if (tpl === "minimal") {
      ctx.fillStyle = theme.primary;
      ctx.fillRect(0, 0, w, 12);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(36, hdrH);
      ctx.lineTo(w - 36, hdrH);
      ctx.stroke();
    } else {
      ctx.fillStyle = theme.primary;
      ctx.fillRect(0, 0, w, hdrH);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(0, hdrH, w, 7);
      if (tpl === "modern") {
        ctx.fillStyle = theme.secondary;
        ctx.fillRect(0, hdrH + 7, w * 0.52, 6);
      }
    }

    drawLogoAt(ctx, imgs.logo, 40, tpl === "minimal" ? 24 : 26, 86, theme);
    ctx.fillStyle = tpl === "minimal" ? theme.primary : "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = tpl === "premium" || tpl === "modern"
      ? '700 32px "Playfair Display", Georgia, serif'
      : "800 30px Inter, sans-serif";
    ctx.fillText(inst, 146, tpl === "minimal" ? 56 : 58);
    ctx.fillStyle = tpl === "minimal" ? theme.secondary : "rgba(255,255,255,0.82)";
    ctx.font = "600 16px Inter, sans-serif";
    ctx.fillText("OFFICIAL STUDENT IDENTITY CARD", 146, tpl === "minimal" ? 90 : 96);

    // Left Photo
    const pw = 230, ph = 276;
    const px = 46, py = 190;
    ctx.save();
    if (tpl === "premium") {
      ctx.fillStyle = theme.accent;
      roundRectPath(ctx, px - 6, py - 6, pw + 12, ph + 12, 14);
      ctx.fill();
    } else {
      ctx.shadowColor = "rgba(15, 34, 56, 0.16)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = "#ffffff";
      roundRectPath(ctx, px - 6, py - 6, pw + 12, ph + 12, 12);
      ctx.fill();
    }
    ctx.restore();
    drawCoverImage(ctx, imgs.photo, px, py, pw, ph, 10);

    // Middle Details
    const dx = 316;
    ctx.fillStyle = theme.primary;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = "800 38px Inter, sans-serif";
    ctx.fillText(fullName, dx, 188);

    ctx.fillStyle = theme.secondary;
    ctx.font = "600 19px Inter, sans-serif";
    ctx.fillText(data.department || "", dx, 236);

    drawMetaRows(ctx, metaRows, dx, 282, 152, 310, 34, "#475569", "#0f172a", 21);

    // Right QR + Signature column
    const rx = w - 210;
    if (opts.showQr) {
      drawQrCode(ctx, buildQrPayload(data), rx + 26, 200, 142, theme.primary);
    }
    drawSignatureBlock(ctx, imgs.signature, rx + 96, 384, 176, 66, "Authorized Signature", "#475569");

    // Bottom Barcode Bar
    if (opts.showBarcode) {
      drawBarcode(ctx, data.studentId, 46, h - 108, 430, 56, "#0f172a");
    }

    // Footer strip
    ctx.fillStyle = theme.primary;
    ctx.fillRect(0, h - 30, w, 30);
    ctx.fillStyle = "#ffffff";
    ctx.font = "600 14px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(data.email || "student@university.edu", w - 36, h - 15);
    ctx.textAlign = "left";
    ctx.fillText(`VALID UNTIL: ${(data.validUntil || "—").toUpperCase()}`, 36, h - 15);

    if (opts.showWatermark) {
      drawSecurityWatermark(ctx, w, h, inst, theme);
    }
  }

  // -------------------------------------------------------------------------
  // 8. Back Card Side (Portrait + Landscape)
  // -------------------------------------------------------------------------
  function drawBackSide(ctx, w, h, data, opts, theme, imgs) {
    const isPortrait = h > w;
    const inst = (data.institutionName || "METROPOLIS UNIVERSITY").toUpperCase();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    // Magnetic Stripe
    ctx.fillStyle = "#182230";
    ctx.fillRect(0, isPortrait ? 56 : 44, w, isPortrait ? 78 : 68);

    // Gold accent hairline
    ctx.fillStyle = theme.accent;
    ctx.fillRect(0, (isPortrait ? 56 : 44) + (isPortrait ? 78 : 68), w, 5);

    const pad = isPortrait ? 56 : 52;
    let y = isPortrait ? 176 : 148;

    // Header
    ctx.fillStyle = theme.primary;
    ctx.font = isPortrait ? "800 24px Inter, sans-serif" : "800 22px Inter, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("TERMS & STUDENT INFORMATION", pad, y);
    y += isPortrait ? 42 : 34;

    // Contact Details Card
    ctx.fillStyle = "#f4f7fb";
    const boxH = isPortrait ? 186 : 138;
    roundRectPath(ctx, pad, y, w - pad * 2, boxH, 12);
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const contactRows = [
      ["Student ID:", data.studentId],
      ["Date of Birth:", formatDisplayDate(data.dob)],
      ["Blood Group:", data.bloodGroup],
      ["Phone:", data.phone],
      ["Email:", data.email],
    ];
    if (isPortrait) {
      drawMetaRows(ctx, contactRows, pad + 26, y + 22, 160, w - pad * 2 - 200, 31, "#475569", "#0f172a", 19);
    } else {
      drawMetaRows(ctx, contactRows.slice(0, 3), pad + 26, y + 20, 145, 250, 36, "#475569", "#0f172a", 18);
      drawMetaRows(ctx, contactRows.slice(3), w / 2 + 12, y + 20, 90, 310, 36, "#475569", "#0f172a", 18);
    }

    y += boxH + (isPortrait ? 34 : 24);

    // Terms & Conditions text
    ctx.fillStyle = theme.primary;
    ctx.font = "700 18px Inter, sans-serif";
    ctx.fillText("Important Notice", pad, y);
    y += 30;

    const terms = [
      "1. This card is the property of " + inst + ".",
      "2. Must be carried at all times while on campus premises.",
      "3. Non-transferable. Loss should be reported immediately to the Registrar.",
      "4. If found, please return to the Campus Security Office.",
    ];
    ctx.fillStyle = "#475569";
    ctx.font = isPortrait ? "500 17px Inter, sans-serif" : "500 15.5px Inter, sans-serif";
    terms.forEach((line) => {
      wrapLines(ctx, line, w - pad * 2, 2).forEach((ln) => {
        ctx.fillText(ln, pad, y);
        y += isPortrait ? 26 : 22;
      });
      y += isPortrait ? 8 : 5;
    });

    // Bottom Return & Codes
    const bottomAreaY = isPortrait ? h - 280 : h - 165;
    if (opts.showBarcode || opts.showQr) {
      if (isPortrait) {
        drawCodesRow(ctx, data, pad, bottomAreaY, w - pad * 2, 96, opts, theme);
        drawSignatureBlock(ctx, imgs.signature, w / 2, h - 144, 240, 72, "Issuing Authority", "#475569");
      } else {
        if (opts.showBarcode) drawBarcode(ctx, data.studentId, pad, bottomAreaY + 26, 330, 58, "#0f172a");
        drawSignatureBlock(ctx, imgs.signature, w / 2 + 12, bottomAreaY + 18, 190, 68, "Issuing Authority", "#475569");
        if (opts.showQr) drawQrCode(ctx, buildQrPayload(data), w - pad - 156, bottomAreaY + 2, 100, theme.primary);
      }
    } else if (!isPortrait) {
      drawSignatureBlock(ctx, imgs.signature, w / 2, bottomAreaY + 18, 220, 68, "Issuing Authority", "#475569");
    }

    // Bottom strip
    ctx.fillStyle = theme.primary;
    ctx.fillRect(0, h - 38, w, 38);
    ctx.fillStyle = "#ffffff";
    ctx.font = "600 14px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${inst}  •  STUDENT SERVICES & SECURITY`, w / 2, h - 19);

    if (opts.showWatermark) {
      drawSecurityWatermark(ctx, w, h, inst, theme);
    }
  }

  // -------------------------------------------------------------------------
  // 9. Master Render Function
  // -------------------------------------------------------------------------
  function renderCard(canvas, data, options) {
    const opts = {
      template: options.template || state.template,
      orientation: options.orientation || state.orientation,
      side: options.side || state.side,
      showQr: options.showQr !== undefined ? options.showQr : state.showQr,
      showBarcode: options.showBarcode !== undefined ? options.showBarcode : state.showBarcode,
      showWatermark: options.showWatermark !== undefined ? options.showWatermark : state.showWatermark,
      theme: options.theme || getActiveTheme(),
    };
    const dims = CARD_DIMS[opts.orientation];
    canvas.width = dims.w;
    canvas.height = dims.h;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, dims.w, dims.h);

    const imgs = {
      photo: options.photoImg !== undefined ? options.photoImg : state.images.photo,
      logo: options.logoImg !== undefined ? options.logoImg : state.images.logo,
      signature: options.signatureImg !== undefined ? options.signatureImg : state.images.signature,
    };

    if (opts.side === "back") {
      drawBackSide(ctx, dims.w, dims.h, data, opts, opts.theme, imgs);
    } else if (opts.orientation === "landscape") {
      drawFrontLandscape(ctx, dims.w, dims.h, data, opts, opts.theme, imgs);
    } else {
      drawFrontPortrait(ctx, dims.w, dims.h, data, opts, opts.theme, imgs);
    }
  }

  function refreshMainPreview() {
    const isLand = state.orientation === "landscape";
    el.cardFrame.classList.toggle("landscape", isLand);
    el.specTopLabel.innerHTML = isLand
      ? "CR80 Standard &bull; 85.6mm &times; 54mm &bull; 300 DPI"
      : "CR80 Standard &bull; 54mm &times; 85.6mm &bull; 300 DPI";
    el.specSideLabel.innerHTML = isLand
      ? "Subtle<br />Guidelines<br />(Horizontal)"
      : "Subtle<br />Guidelines<br />(Vertical)";
    el.orientationStatus.innerHTML = isLand
      ? "Landscape (85.6 &times; 54mm)"
      : "Portrait (54 &times; 85.6mm)";

    el.labelFront.classList.toggle("active", state.side === "front");
    el.labelBack.classList.toggle("active", state.side === "back");

    renderCard(el.canvas, state.student, {});
  }

  function refreshTemplateThumbnails() {
    document.querySelectorAll(".mini-thumb-canvas").forEach((thumb) => {
      const tpl = thumb.dataset.thumb;
      const off = document.createElement("canvas");
      renderCard(off, state.student, {
        template: tpl,
        orientation: "portrait",
        side: "front",
        showWatermark: false,
      });
      const tctx = thumb.getContext("2d");
      tctx.clearRect(0, 0, thumb.width, thumb.height);
      tctx.drawImage(off, 0, 0, thumb.width, thumb.height);
    });
  }

  // -------------------------------------------------------------------------
  // 10. Export Engine (PNG, JPG, SVG, PDF, A4 Bulk Sheet, Print)
  // -------------------------------------------------------------------------
  function safeCanvasToDataURL(canvas, mime, quality) {
    try {
      return canvas.toDataURL(mime, quality);
    } catch (err) {
      showToast(
        "Browser blocked export on local file:// image. Open via a local server or upload your own photo/logo.",
        "error"
      );
      return null;
    }
  }

  function triggerDownload(href, filename) {
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function exportImage(format) {
    if (!validateForm()) return;
    const off = document.createElement("canvas");
    renderCard(off, state.student, {});
    const mime = format === "jpg" ? "image/jpeg" : "image/png";
    const dataUrl = safeCanvasToDataURL(off, mime, 0.94);
    if (!dataUrl) return;
    const name = `${sanitizeFilename(state.student.studentName)}-${state.side}.${format}`;
    triggerDownload(dataUrl, name);
    showToast(`Downloaded ${name.toUpperCase()}`, "success");
  }

  function exportSvg() {
    if (!validateForm()) return;
    const dims = CARD_DIMS[state.orientation];
    const off = document.createElement("canvas");
    renderCard(off, state.student, {});
    const rasterDataUrl = safeCanvasToDataURL(off, "image/png");
    if (!rasterDataUrl) return;

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${dims.mmW}mm" height="${dims.mmH}mm" viewBox="0 0 ${dims.w} ${dims.h}">
  <title>${escapeXml(state.student.studentName)} - Student ID Card</title>
  <defs>
    <clipPath id="cardClip">
      <rect x="0" y="0" width="${dims.w}" height="${dims.h}" rx="28" ry="28" />
    </clipPath>
  </defs>
  <image href="${rasterDataUrl}" x="0" y="0" width="${dims.w}" height="${dims.h}" clip-path="url(#cardClip)" />
</svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const name = `${sanitizeFilename(state.student.studentName)}-${state.side}.svg`;
    triggerDownload(url, name);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Downloaded ${name}`, "success");
  }

  function escapeXml(str) {
    return (str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function exportSinglePdf() {
    if (!validateForm()) return;
    if (!window.jspdf || !window.jspdf.jsPDF) {
      showToast("PDF library is still loading. Please try again in a second.", "error");
      return;
    }
    const { jsPDF } = window.jspdf;
    const dims = CARD_DIMS[state.orientation];
    const doc = new jsPDF({
      orientation: state.orientation,
      unit: "mm",
      format: [dims.mmW, dims.mmH],
    });

    const frontCanvas = document.createElement("canvas");
    renderCard(frontCanvas, state.student, { side: "front" });
    const frontUrl = safeCanvasToDataURL(frontCanvas, "image/png");
    if (!frontUrl) return;
    doc.addImage(frontUrl, "PNG", 0, 0, dims.mmW, dims.mmH);

    const backCanvas = document.createElement("canvas");
    renderCard(backCanvas, state.student, { side: "back" });
    const backUrl = safeCanvasToDataURL(backCanvas, "image/png");
    if (backUrl) {
      doc.addPage([dims.mmW, dims.mmH], state.orientation);
      doc.addImage(backUrl, "PNG", 0, 0, dims.mmW, dims.mmH);
    }

    const filename = `${sanitizeFilename(state.student.studentName)}-CR80.pdf`;
    doc.save(filename);
    showToast(`Saved print-ready PDF: ${filename}`, "success");
  }

  function exportBulkA4Pdf(records) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      showToast("PDF library is still loading. Please try again.", "error");
      return;
    }
    const list = records && records.length > 0 ? records : Array(4).fill(state.student);
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageW = 210, pageH = 297;
    const isLand = state.orientation === "landscape";
    const cardW = isLand ? 85.6 : 54;
    const cardH = isLand ? 54 : 85.6;
    const cols = isLand ? 2 : 3;
    const rows = isLand ? 4 : 3;
    const gapX = 10, gapY = 10;
    const totalW = cols * cardW + (cols - 1) * gapX;
    const totalH = rows * cardH + (rows - 1) * gapY;
    const startX = (pageW - totalW) / 2;
    const startY = (pageH - totalH) / 2;
    const perPage = cols * rows;

    let failed = false;
    list.forEach((student, idx) => {
      if (failed) return;
      const slot = idx % perPage;
      if (idx > 0 && slot === 0) doc.addPage();
      const col = slot % cols;
      const row = Math.floor(slot / cols);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);

      const off = document.createElement("canvas");
      renderCard(off, student, { side: "front" });
      const dataUrl = safeCanvasToDataURL(off, "image/png");
      if (!dataUrl) {
        failed = true;
        return;
      }
      doc.addImage(dataUrl, "PNG", x, y, cardW, cardH);

      // Subtle crop guide border
      doc.setDrawColor(190, 200, 212);
      doc.setLineWidth(0.2);
      doc.rect(x - 0.5, y - 0.5, cardW + 1, cardH + 1);
    });

    if (failed) return;
    doc.save("IDForge-Bulk-Print-Sheet-A4.pdf");
    showToast(`Exported A4 sheet with ${list.length} ID card(s)`, "success");
  }

  function printCurrentCard() {
    if (!validateForm()) return;
    const frontCanvas = document.createElement("canvas");
    renderCard(frontCanvas, state.student, { side: "front" });
    const backCanvas = document.createElement("canvas");
    renderCard(backCanvas, state.student, { side: "back" });

    const fUrl = safeCanvasToDataURL(frontCanvas, "image/png");
    const bUrl = safeCanvasToDataURL(backCanvas, "image/png");
    if (!fUrl || !bUrl) return;

    el.printFrontImg.src = fUrl;
    el.printBackImg.src = bUrl;
    setTimeout(() => window.print(), 120);
  }

  // -------------------------------------------------------------------------
  // 11. Bulk CSV Parser & Renderer
  // -------------------------------------------------------------------------
  function parseCsv(text) {
    const rows = [];
    let current = [];
    let cell = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        current.push(cell.trim());
        cell = "";
      } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
        current.push(cell.trim());
        if (current.some((v) => v.length > 0)) rows.push(current);
        current = [];
        cell = "";
        if (ch === "\r") i++;
      } else if (ch !== "\r") {
        cell += ch;
      }
    }
    current.push(cell.trim());
    if (current.some((v) => v.length > 0)) rows.push(current);
    if (rows.length < 2) return [];

    const headers = rows[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
    const pick = (obj, keys) => {
      for (const k of keys) {
        if (obj[k] !== undefined && obj[k] !== "") return obj[k];
      }
      return "";
    };

    return rows.slice(1).map((cols, idx) => {
      const map = {};
      headers.forEach((h, i) => {
        map[h] = cols[i] || "";
      });
      return {
        institutionName: pick(map, ["institution", "institutionname", "university", "college"]) || state.student.institutionName,
        studentName: pick(map, ["name", "studentname", "fullname"]) || `Student ${idx + 1}`,
        studentId: pick(map, ["studentid", "id", "rollno", "rollnumber"]) || `ID-${1000 + idx}`,
        department: pick(map, ["department", "course", "dept", "program"]) || "General Studies",
        batch: pick(map, ["batch", "academicbatch", "year"]) || "2024-2028",
        bloodGroup: pick(map, ["bloodgroup", "blood"]) || "O+",
        validUntil: pick(map, ["validuntil", "validtill", "expiry", "valid"]) || "June 2028",
        dob: pick(map, ["dob", "dateofbirth", "birthdate"]) || "",
        email: pick(map, ["email", "emailaddress"]) || "",
        phone: pick(map, ["phone", "phonenumber", "mobile"]) || "",
      };
    });
  }

  function renderBulkGrid() {
    const records = state.bulkRecords;
    const hasRecords = records.length > 0;
    el.bulkEmptyState.classList.toggle("hidden", hasRecords);
    el.bulkGrid.classList.toggle("hidden", !hasRecords);
    el.bulkSummary.classList.toggle("hidden", !hasRecords);
    el.bulkExportPdfBtn.disabled = !hasRecords;

    if (!hasRecords) {
      el.bulkSubtext.textContent = "Upload a CSV file on the left or load sample records to generate multiple ID cards instantly.";
      el.bulkGrid.innerHTML = "";
      return;
    }

    el.bulkCountLabel.textContent = `${records.length} student(s) loaded`;
    el.bulkSubtext.textContent = `Showing ${records.length} generated cards using your active template and color theme.`;
    el.bulkGrid.innerHTML = "";

    records.forEach((student) => {
      const card = document.createElement("div");
      card.className = "bulk-card-item";

      const cv = document.createElement("canvas");
      renderCard(cv, student, { side: "front" });

      const meta = document.createElement("div");
      meta.className = "bulk-card-meta";
      meta.innerHTML = `<strong>${escapeXml(student.studentName)}</strong><span>${escapeXml(student.studentId)} &bull; ${escapeXml(student.department)}</span>`;

      const btns = document.createElement("div");
      btns.className = "bulk-card-btns";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-outline";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => {
        applyStudentToForm(student);
        setMode("single");
        showToast(`Loaded ${student.studentName} into editor`, "success");
      });

      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "btn btn-primary";
      dlBtn.textContent = "PNG";
      dlBtn.addEventListener("click", () => {
        const off = document.createElement("canvas");
        renderCard(off, student, { side: "front" });
        const url = safeCanvasToDataURL(off, "image/png");
        if (url) {
          triggerDownload(url, `${sanitizeFilename(student.studentName)}.png`);
          showToast(`Downloaded ${student.studentName}.png`, "success");
        }
      });

      btns.append(editBtn, dlBtn);
      card.append(cv, meta, btns);
      el.bulkGrid.appendChild(card);
    });
  }

  function applyStudentToForm(student) {
    state.student = { ...DEFAULT_DATA, ...student };
    Object.keys(DEFAULT_DATA).forEach((key) => {
      const input = document.getElementById(key);
      if (input) input.value = state.student[key] || "";
    });
    validateForm();
    refreshMainPreview();
    refreshTemplateThumbnails();
  }

  function setMode(mode) {
    state.mode = mode;
    const isBulk = mode === "bulk";
    el.tabSingleCard.classList.toggle("active", !isBulk);
    el.tabBulkCsv.classList.toggle("active", isBulk);
    el.tabSingleCard.setAttribute("aria-selected", String(!isBulk));
    el.tabBulkCsv.setAttribute("aria-selected", String(isBulk));

    el.singleFormContainer.classList.toggle("hidden", isBulk);
    el.bulkSidebarInfo.classList.toggle("hidden", !isBulk);
    el.singlePreviewView.classList.toggle("hidden", isBulk);
    el.bulkPreviewView.classList.toggle("hidden", !isBulk);
    el.breadcrumbCurrent.textContent = isBulk ? "Bulk CSV Generator" : "ID Card Generator";
    if (isBulk) renderBulkGrid();
  }

  // -------------------------------------------------------------------------
  // 12. Event Listeners
  // -------------------------------------------------------------------------
  function handleImageUpload(fileInput, targetKey, thumbEl, labelText) {
    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        showToast("Please select a valid image file (PNG, JPG, WebP, SVG).", "error");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast("Image exceeds 5 MB limit.", "error");
        return;
      }
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const dataUrl = ev.target.result;
        const img = await loadImage(dataUrl);
        if (!img) {
          showToast("Could not decode image file.", "error");
          return;
        }
        state.images[targetKey] = img;
        state.images[`${targetKey}Src`] = dataUrl;
        if (targetKey === "signature") {
          el.sigPreviewIcon.innerHTML = `<img src="${dataUrl}" alt="Signature preview" />`;
          el.sigUploadLabel.textContent = "Signature Uploaded";
        } else if (thumbEl) {
          thumbEl.src = dataUrl;
        }
        refreshMainPreview();
        refreshTemplateThumbnails();
        if (state.mode === "bulk") renderBulkGrid();
        showToast(`${labelText} updated`, "success");
      };
      reader.readAsDataURL(file);
    });
  }

  function bindEvents() {
    // Live Form Inputs
    el.idForm.addEventListener("input", (e) => {
      const target = e.target;
      if (target && target.name && Object.prototype.hasOwnProperty.call(state.student, target.name)) {
        state.student[target.name] = target.value;
        validateForm();
        refreshMainPreview();
        refreshTemplateThumbnails();
      }
    });

    // Mode tabs
    el.tabSingleCard.addEventListener("click", () => setMode("single"));
    el.tabBulkCsv.addEventListener("click", () => setMode("bulk"));

    // Template Switching
    el.templateGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".template-thumb");
      if (!btn) return;
      state.template = btn.dataset.template;
      el.templateGrid.querySelectorAll(".template-thumb").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-checked", String(active));
      });
      refreshMainPreview();
      if (state.mode === "bulk") renderBulkGrid();
    });

    // Theme Swatches
    el.themeSwatches.addEventListener("click", (e) => {
      const btn = e.target.closest(".swatch[data-theme]");
      if (!btn) return;
      state.customPrimary = null;
      state.themeKey = btn.dataset.theme;
      el.themeSwatches.querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
      btn.classList.add("active");
      refreshMainPreview();
      refreshTemplateThumbnails();
      if (state.mode === "bulk") renderBulkGrid();
    });

    el.customPrimaryColor.addEventListener("input", (e) => {
      state.customPrimary = e.target.value;
      el.themeSwatches.querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
      e.target.parentElement.classList.add("active");
      refreshMainPreview();
      refreshTemplateThumbnails();
      if (state.mode === "bulk") renderBulkGrid();
    });

    // Front / Back Switch
    el.cardSideToggle.addEventListener("change", () => {
      state.side = el.cardSideToggle.checked ? "back" : "front";
      refreshMainPreview();
    });

    // Orientation Toggle
    el.orientationToggleBtn.addEventListener("click", () => {
      state.orientation = state.orientation === "portrait" ? "landscape" : "portrait";
      refreshMainPreview();
      if (state.mode === "bulk") renderBulkGrid();
      showToast(`Switched to ${state.orientation} CR80 layout`);
    });

    // Code & Security Toggles
    const syncBothSwitch = () => {
      el.toggleBothCodes.checked = state.showQr || state.showBarcode;
    };

    el.toggleBothCodes.addEventListener("change", () => {
      const on = el.toggleBothCodes.checked;
      state.showQr = on;
      state.showBarcode = on;
      el.toggleQrCode.checked = on;
      el.toggleBarcode.checked = on;
      refreshMainPreview();
      if (state.mode === "bulk") renderBulkGrid();
    });

    el.toggleQrCode.addEventListener("change", () => {
      state.showQr = el.toggleQrCode.checked;
      syncBothSwitch();
      refreshMainPreview();
      if (state.mode === "bulk") renderBulkGrid();
    });

    el.toggleBarcode.addEventListener("change", () => {
      state.showBarcode = el.toggleBarcode.checked;
      syncBothSwitch();
      refreshMainPreview();
      if (state.mode === "bulk") renderBulkGrid();
    });

    el.toggleWatermark.addEventListener("change", () => {
      state.showWatermark = el.toggleWatermark.checked;
      refreshMainPreview();
      if (state.mode === "bulk") renderBulkGrid();
    });

    // Uploads
    handleImageUpload(el.photoUpload, "photo", el.photoPreviewThumb, "Student photo");
    handleImageUpload(el.signatureUpload, "signature", null, "Signature");
    handleImageUpload(el.logoUpload, "logo", el.logoPreviewThumb, "University logo");

    // Exports & Print
    el.exportPdfBtn.addEventListener("click", exportSinglePdf);
    el.exportPngBtn.addEventListener("click", () => exportImage("png"));
    el.exportJpgBtn.addEventListener("click", () => exportImage("jpg"));
    el.exportSvgBtn.addEventListener("click", exportSvg);
    el.downloadCardBtn.addEventListener("click", () => exportImage("png"));
    el.bulkPrintSheetBtn.addEventListener("click", () => exportBulkA4Pdf(state.bulkRecords));
    el.printCardBtn.addEventListener("click", printCurrentCard);

    // Reset Form
    el.resetFormBtn.addEventListener("click", async () => {
      state.student = { ...DEFAULT_DATA };
      state.template = "modern";
      state.orientation = "portrait";
      state.side = "front";
      state.themeKey = "navy-gold";
      state.customPrimary = null;
      state.showQr = true;
      state.showBarcode = true;
      state.showWatermark = true;
      el.cardSideToggle.checked = false;
      el.toggleQrCode.checked = true;
      el.toggleBarcode.checked = true;
      el.toggleBothCodes.checked = true;
      el.toggleWatermark.checked = true;

      el.photoUpload.value = "";
      el.signatureUpload.value = "";
      el.logoUpload.value = "";
      el.photoPreviewThumb.src = "assets/default-student.png";
      el.logoPreviewThumb.src = "assets/logo.png";
      el.sigUploadLabel.textContent = "Upload Signature";
      el.sigPreviewIcon.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/></svg>`;
      state.images.signature = null;
      state.images.photo = await loadImage("assets/default-student.png");
      state.images.logo = await loadImage("assets/logo.png");

      el.templateGrid.querySelectorAll(".template-thumb").forEach((b) => {
        b.classList.toggle("active", b.dataset.template === "modern");
      });
      el.themeSwatches.querySelectorAll(".swatch").forEach((s) => {
        s.classList.toggle("active", s.dataset.theme === "navy-gold");
      });

      applyStudentToForm(DEFAULT_DATA);
      showToast("Form reset to default sample card", "success");
    });

    // Bulk CSV Actions
    const readCsvFile = (file) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const parsed = parseCsv(ev.target.result || "");
        if (!parsed.length) {
          showToast("No valid student rows found in CSV file.", "error");
          return;
        }
        state.bulkRecords = parsed;
        setMode("bulk");
        renderBulkGrid();
        showToast(`Loaded ${parsed.length} student record(s) from CSV`, "success");
      };
      reader.readAsText(file);
    };

    el.csvFileInput.addEventListener("change", () => readCsvFile(el.csvFileInput.files[0]));
    el.csvDropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      el.csvDropzone.classList.add("dragover");
    });
    el.csvDropzone.addEventListener("dragleave", () => el.csvDropzone.classList.remove("dragover"));
    el.csvDropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      el.csvDropzone.classList.remove("dragover");
      const file = e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) readCsvFile(file);
    });

    el.downloadSampleCsvBtn.addEventListener("click", () => {
      const header = "name,student_id,department,batch,blood_group,valid_until,dob,email,phone,institution";
      const rows = DEMO_BULK_STUDENTS.map((s) =>
        [
          s.studentName,
          s.studentId,
          s.department,
          s.batch,
          s.bloodGroup,
          s.validUntil,
          s.dob,
          s.email,
          s.phone,
          s.institutionName,
        ]
          .map((v) => `"${v}"`)
          .join(",")
      );
      const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      triggerDownload(url, "sample-students.csv");
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Downloaded sample-students.csv", "success");
    });

    el.loadDemoBulkBtn.addEventListener("click", () => {
      state.bulkRecords = DEMO_BULK_STUDENTS.map((s) => ({ ...s }));
      renderBulkGrid();
      showToast("Loaded 6 demo student records", "success");
    });

    el.clearBulkBtn.addEventListener("click", () => {
      state.bulkRecords = [];
      el.csvFileInput.value = "";
      renderBulkGrid();
      showToast("Cleared bulk records");
    });

    el.bulkExportPdfBtn.addEventListener("click", () => exportBulkA4Pdf(state.bulkRecords));

    // Info Modal
    const closeModal = () => el.infoModal.classList.add("hidden");
    el.helpInfoBtn.addEventListener("click", () => el.infoModal.classList.remove("hidden"));
    el.closeInfoModal.addEventListener("click", closeModal);
    el.okInfoModal.addEventListener("click", closeModal);
    el.infoModal.addEventListener("click", (e) => {
      if (e.target === el.infoModal) closeModal();
    });

    // Top Nav Buttons (functional shortcuts)
    document.getElementById("navDashboardBtn").addEventListener("click", () => setMode("bulk"));
    document.getElementById("navToolsBtn").addEventListener("click", () => setMode("single"));
  }

  // -------------------------------------------------------------------------
  // 13. Initialize App
  // -------------------------------------------------------------------------
  async function init() {
    bindEvents();
    const [defaultPhoto, defaultLogo] = await Promise.all([
      loadImage("assets/default-student.png"),
      loadImage("assets/logo.png"),
    ]);
    state.images.photo = defaultPhoto;
    state.images.logo = defaultLogo;

    refreshMainPreview();
    refreshTemplateThumbnails();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
