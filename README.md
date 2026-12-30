# IDForge – Student ID Card Generator

A modern, client-side **Student Identity Card Generator** built with HTML5, CSS3, Vanilla JavaScript, HTML5 Canvas, jsPDF, JsBarcode, and QR Code generation.

No backend server or build step is required. All student data, photos, signatures, and CSV batches are processed locally in your browser.

## Features

- **CR80 Standard Card Rendering (300 DPI)**: Exact 85.6mm × 54mm proportions (`638 × 1011 px` Portrait, `1011 × 638 px` Landscape).
- **Live Real-Time Preview**: Instant canvas updates as you type, toggle options, or upload images.
- **Front & Back Card Sides**: Switch between front ID view and back side (terms, student contact details, emergency return info, barcode, and signature strip).
- **4 Professional Templates**:
  1. Modern University
  2. Corporate Student
  3. Minimal White
  4. Premium Blue & Gold
- **Custom Color Themes**: 6 curated palettes plus custom color picker.
- **Automatic Codes**: Real scannable **Code 128 Barcode** and **QR Code** (encodes student details).
- **Security Overlays**: Optional diagonal watermark pattern and iridescent corner hologram seal.
- **Multiple Export Formats**:
  - Print-Ready PDF (CR80 Front & Back)
  - High-Resolution PNG (300 DPI)
  - Compressed JPG (CR80)
  - Vector SVG Markup
  - A4 Bulk Print Sheet (PDF Grid with crop marks)
- **Bulk CSV Generation**: Upload a CSV file (or load the built-in 6-student demo dataset), preview every student card, download individually, edit in single mode, or export an A4 print-ready PDF sheet.
- **Form Validation & Reset**: Inline validation for required fields, email, and phone number.
- **Responsive Design**: Works on desktop, tablet, and mobile viewports.

## Project Structure

```text
student-id-generator/
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── logo.png
│   └── default-student.png
└── README.md
```

## Quick Start

For full Canvas image export compatibility (PNG/JPG/PDF) without browser `file://` CORS restrictions, serve the folder with any static server:

```bash
# Using Python
python -m http.server 8000

# Or using Node.js
npx serve .
```

Then open `http://localhost:8000` in your browser.

## Supported CSV Columns

Case-insensitive header matching is supported for:

```text
name, student_id, department, batch, blood_group, valid_until, dob, email, phone, institution
```
