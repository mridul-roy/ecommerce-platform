const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
  LevelFormat, PageBreak
} = require('docx');
const fs = require('fs');

// ─── helpers ──────────────────────────────────────────────────────────────
const border  = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const borders = { top: border, bottom: border, left: border, right: border };
const cm = { top: 80, bottom: 80, left: 120, right: 120 };

const H1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
const H2 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(text)] });
const H3 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(text)] });

const P  = (text, opts = {}) => new Paragraph({
  spacing: { after: 120 },
  children: [new TextRun({ text, ...opts })]
});

const BOLD = (text) => P(text, { bold: true });

const CODE = (text) => new Paragraph({
  spacing: { after: 80 },
  shading: { fill: "F4F4F4", type: ShadingType.CLEAR },
  indent: { left: 360 },
  children: [new TextRun({ text, font: "Courier New", size: 18 })]
});

const BLANK = () => new Paragraph({ children: [new TextRun("")], spacing: { after: 120 } });

const bullet = (text, bold = false) => new Paragraph({
  numbering: { reference: "bullets", level: 0 },
  children: [new TextRun({ text, bold })]
});

// table row helper: [label, value, labelColor]
const TR = (cols, shade = false) => new TableRow({
  children: cols.map((c, i) => new TableCell({
    borders,
    width: { size: c.w, type: WidthType.DXA },
    shading: { fill: shade && i === 0 ? "F2F7FF" : (c.fill || "FFFFFF"), type: ShadingType.CLEAR },
    margins: cm,
    children: [new Paragraph({
      children: [new TextRun({ text: c.t, bold: c.bold || false, color: c.color || "000000", font: c.mono ? "Courier New" : "Arial", size: c.size || 20 })]
    })]
  }))
});

// Header row for tables
const TH = (cols) => new TableRow({
  children: cols.map(c => new TableCell({
    borders,
    width: { size: c.w, type: WidthType.DXA },
    shading: { fill: "1F4788", type: ShadingType.CLEAR },
    margins: cm,
    children: [new Paragraph({
      children: [new TextRun({ text: c.t, bold: true, color: "FFFFFF", size: 20 })]
    })]
  }))
});

// Method badge color
const methodColors = { GET: "27AE60", POST: "2980B9", PUT: "E67E22", DELETE: "E74C3C", PATCH: "8E44AD" };

const endpointTable = (rows) => new Table({
  width: { size: 9360, type: WidthType.DXA },
  columnWidths: [1200, 3600, 1560, 3000],
  rows: [
    TH([
      { t: "Method", w: 1200 },
      { t: "Endpoint", w: 3600 },
      { t: "Auth", w: 1560 },
      { t: "Description", w: 3000 },
    ]),
    ...rows.map((r, i) => TR([
      { t: r[0], w: 1200, bold: true, color: methodColors[r[0]] || "333333" },
      { t: r[1], w: 3600, mono: true, size: 18 },
      { t: r[2], w: 1560 },
      { t: r[3], w: 3000 },
    ], i % 2 === 1))
  ]
});

// ─── document ─────────────────────────────────────────────────────────────
const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 36, bold: true, color: "1F4788" },
        paragraph: { spacing: { before: 360, after: 200 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, color: "2E75B6" },
        paragraph: { spacing: { before: 280, after: 160 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, color: "2980B9" },
        paragraph: { spacing: { before: 200, after: 120 }, outlineLevel: 2 } },
    ]
  },
  numbering: {
    config: [
      { reference: "bullets", levels: [
        { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }
      ]},
      { reference: "numbers", levels: [
        { level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }
      ]}
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1260, bottom: 1440, left: 1260 }
      }
    },
    children: [
      // ══════════════════════════════════════════════════
      // COVER PAGE
      // ══════════════════════════════════════════════════
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 2880, after: 360 },
        children: [new TextRun({ text: "E-COMMERCE PLATFORM", size: 56, bold: true, color: "1F4788" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 240 },
        children: [new TextRun({ text: "REST API Documentation & Testing Guide", size: 32, color: "2E75B6" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 720 },
        children: [new TextRun({ text: "Gaming Accessories Store — Backend API Reference", size: 24, italics: true, color: "555555" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 240 },
        children: [new TextRun({ text: `Version 1.0  •  ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`, size: 22, color: "777777" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
        children: [new TextRun({ text: "Base URL: http://localhost:8000/api", size: 24, bold: true, font: "Courier New", color: "1F4788" })]
      }),
      new Paragraph({ children: [new PageBreak()] }),

      // ══════════════════════════════════════════════════
      // TABLE OF CONTENTS
      // ══════════════════════════════════════════════════
      H1("Table of Contents"),
      ...[
        "1. Getting Started",
        "2. Authentication Setup",
        "3. Module 1 — Authentication API",
        "4. Module 2 — Products API",
        "5. Module 3 — Categories & Brands",
        "6. Module 4 — Cart API",
        "7. Module 5 — Orders API",
        "8. Module 6 — Payments API",
        "9. Module 7 — Reviews API",
        "10. Error Reference",
        "11. Testing Checklist",
      ].map(t => P(t)),
      new Paragraph({ children: [new PageBreak()] }),

      // ══════════════════════════════════════════════════
      // SECTION 1 — GETTING STARTED
      // ══════════════════════════════════════════════════
      H1("1. Getting Started"),
      H2("1.1  Prerequisites"),
      bullet("Django backend running on http://localhost:8000"),
      bullet("MySQL database connected and migrated"),
      bullet("Postman, Insomnia, or any HTTP client installed"),
      bullet("A registered user account (see Section 3)"),
      BLANK(),

      H2("1.2  Base URL & Headers"),
      P("All requests use the following base URL and headers:"),
      CODE("Base URL:  http://localhost:8000/api"),
      CODE("Content-Type: application/json"),
      CODE("Authorization: Bearer <access_token>   ← Required for protected routes"),
      BLANK(),

      H2("1.3  Response Format"),
      P("Every API response follows this consistent structure:"),
      CODE('{ "success": true,  "message": "...",  "data": { ... } }'),
      CODE('{ "success": false, "message": "...",  "errors": { ... } }'),
      BLANK(),

      H2("1.4  Authentication Flow"),
      new Paragraph({
        numbering: { reference: "numbers", level: 0 },
        children: [new TextRun("Register  →  POST /api/auth/register/")]
      }),
      new Paragraph({
        numbering: { reference: "numbers", level: 0 },
        children: [new TextRun("Login     →  POST /api/auth/login/  (returns access + refresh tokens)")]
      }),
      new Paragraph({
        numbering: { reference: "numbers", level: 0 },
        children: [new TextRun("Copy the access token from the response")]
      }),
      new Paragraph({
        numbering: { reference: "numbers", level: 0 },
        children: [new TextRun("Add header: Authorization: Bearer <access_token>")]
      }),
      new Paragraph({
        numbering: { reference: "numbers", level: 0 },
        children: [new TextRun("Access token expires in 60 min — use refresh token to get a new one")]
      }),
      new Paragraph({ children: [new PageBreak()] }),

      // ══════════════════════════════════════════════════
      // SECTION 2 — AUTH SETUP
      // ══════════════════════════════════════════════════
      H1("2. Authentication Setup"),
      P("Before testing any protected endpoint, complete these steps once:"),
      BLANK(),

      H2("Step 1 — Register an Account"),
      CODE("POST  http://localhost:8000/api/auth/register/"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{'),
      CODE('  "email":            "test@example.com",'),
      CODE('  "first_name":       "Test",'),
      CODE('  "last_name":        "User",'),
      CODE('  "phone_number":     "+8801712345678",'),
      CODE('  "password":         "Test@1234",'),
      CODE('  "password_confirm": "Test@1234"'),
      CODE('}'),
      BLANK(),
      BOLD("Expected Response (201 Created):"),
      CODE('{ "success": true, "message": "Account created successfully!",'),
      CODE('  "data": { "access": "eyJ...", "refresh": "eyJ...", "user": { ... } } }'),
      BLANK(),

      H2("Step 2 — Login"),
      CODE("POST  http://localhost:8000/api/auth/login/"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{ "email": "test@example.com", "password": "Test@1234" }'),
      BLANK(),
      BOLD("Expected Response (200 OK):"),
      CODE('{ "success": true, "message": "Welcome back, Test!",'),
      CODE('  "data": { "access": "eyJ...", "refresh": "eyJ..." } }'),
      BLANK(),
      P("⚠️  Copy the access token — you will use it in all following requests.", { bold: true, color: "C0392B" }),
      new Paragraph({ children: [new PageBreak()] }),

      // ══════════════════════════════════════════════════
      // SECTION 3 — AUTH API
      // ══════════════════════════════════════════════════
      H1("3. Module 1 — Authentication API"),
      H2("3.1  Endpoints Overview"),
      endpointTable([
        ["POST",   "/api/auth/register/",                     "No",  "Create new user account"],
        ["POST",   "/api/auth/login/",                        "No",  "Login and get tokens"],
        ["POST",   "/api/auth/logout/",                       "Yes", "Logout and blacklist token"],
        ["POST",   "/api/auth/token/refresh/",                "No",  "Get new access token"],
        ["GET",    "/api/auth/profile/",                      "Yes", "Get current user profile"],
        ["PUT",    "/api/auth/profile/",                      "Yes", "Update user profile"],
        ["POST",   "/api/auth/change-password/",              "Yes", "Change password"],
        ["GET",    "/api/auth/addresses/",                    "Yes", "List all addresses"],
        ["POST",   "/api/auth/addresses/",                    "Yes", "Add new address"],
        ["GET",    "/api/auth/addresses/<id>/",               "Yes", "Get address detail"],
        ["PUT",    "/api/auth/addresses/<id>/",               "Yes", "Update address"],
        ["DELETE", "/api/auth/addresses/<id>/",               "Yes", "Delete address"],
        ["POST",   "/api/auth/addresses/<id>/set-default/",   "Yes", "Set as default address"],
      ]),
      BLANK(),

      H2("3.2  Test Cases"),
      H3("Test A — Get Profile"),
      CODE("GET  http://localhost:8000/api/auth/profile/"),
      CODE("Authorization: Bearer <access_token>"),
      BLANK(),
      BOLD("Expected Response:"),
      CODE('{ "success": true, "data": { "id": 1, "email": "test@example.com",'),
      CODE('  "first_name": "Test", "profile": { ... }, ... } }'),
      BLANK(),

      H3("Test B — Update Profile"),
      CODE("PUT  http://localhost:8000/api/auth/profile/"),
      CODE("Authorization: Bearer <access_token>"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{ "first_name": "Updated", "last_name": "Name", "phone_number": "+8801712345678" }'),
      BLANK(),

      H3("Test C — Add Address"),
      CODE("POST  http://localhost:8000/api/auth/addresses/"),
      CODE("Authorization: Bearer <access_token>"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{'),
      CODE('  "full_name":       "Test User",'),
      CODE('  "phone_number":    "+8801712345678",'),
      CODE('  "address_line1":   "123 Main Street",'),
      CODE('  "city":            "Dhaka",'),
      CODE('  "postal_code":     "1200",'),
      CODE('  "country":         "Bangladesh",'),
      CODE('  "address_type":    "both",'),
      CODE('  "is_default":      true'),
      CODE('}'),
      BLANK(),

      H3("Test D — Refresh Token"),
      CODE("POST  http://localhost:8000/api/auth/token/refresh/"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{ "refresh": "<refresh_token>" }'),
      BLANK(),
      BOLD("Expected Response:"),
      CODE('{ "success": true, "data": { "access": "eyJ..." } }'),
      new Paragraph({ children: [new PageBreak()] }),

      // ══════════════════════════════════════════════════
      // SECTION 4 — PRODUCTS API
      // ══════════════════════════════════════════════════
      H1("4. Module 2 — Products API"),
      H2("4.1  Endpoints Overview"),
      endpointTable([
        ["GET",  "/api/products/",                   "No",    "List all products (paginated)"],
        ["GET",  "/api/products/search/?q=keyword",  "No",    "Search products"],
        ["GET",  "/api/products/featured/",          "No",    "Get featured products"],
        ["GET",  "/api/products/new-arrivals/",      "No",    "Get new arrival products"],
        ["GET",  "/api/products/on-sale/",           "No",    "Get sale products"],
        ["GET",  "/api/products/<slug>/",            "No",    "Get product detail"],
        ["POST", "/api/products/admin/products/",    "Admin", "Create product"],
        ["PUT",  "/api/products/admin/products/<slug>/","Admin","Update product"],
      ]),
      BLANK(),

      H2("4.2  Filter Parameters"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2340, 3120, 3900],
        rows: [
          TH([{ t: "Parameter", w: 2340 }, { t: "Example", w: 3120 }, { t: "Description", w: 3900 }]),
          TR([{ t: "min_price", w: 2340 }, { t: "?min_price=1000", w: 3120, mono: true }, { t: "Minimum price filter", w: 3900 }]),
          TR([{ t: "max_price", w: 2340 }, { t: "?max_price=5000", w: 3120, mono: true }, { t: "Maximum price filter", w: 3900 }], true),
          TR([{ t: "category",  w: 2340 }, { t: "?category=gaming-mouse", w: 3120, mono: true }, { t: "Filter by category slug", w: 3900 }]),
          TR([{ t: "brand",     w: 2340 }, { t: "?brand=logitech", w: 3120, mono: true }, { t: "Filter by brand slug", w: 3900 }], true),
          TR([{ t: "brands",    w: 2340 }, { t: "?brands=logitech,razer", w: 3120, mono: true }, { t: "Multiple brands (comma-separated)", w: 3900 }]),
          TR([{ t: "in_stock",  w: 2340 }, { t: "?in_stock=true", w: 3120, mono: true }, { t: "Only show in-stock products", w: 3900 }], true),
          TR([{ t: "is_featured", w: 2340 }, { t: "?is_featured=true", w: 3120, mono: true }, { t: "Featured products only", w: 3900 }]),
          TR([{ t: "is_on_sale", w: 2340 }, { t: "?is_on_sale=true", w: 3120, mono: true }, { t: "Sale products only", w: 3900 }], true),
          TR([{ t: "ordering",  w: 2340 }, { t: "?ordering=price", w: 3120, mono: true }, { t: "Sort: price, -price, created_at, name", w: 3900 }]),
          TR([{ t: "search",    w: 2340 }, { t: "?search=mouse", w: 3120, mono: true }, { t: "Text search", w: 3900 }], true),
        ]
      }),
      BLANK(),

      H2("4.3  Test Cases"),
      H3("Test A — List Products"),
      CODE("GET  http://localhost:8000/api/products/"),
      BLANK(),
      BOLD("Expected Response:"),
      CODE('{ "count": 20, "next": "...?page=2", "results": [ { "id": 1, "name": "...", "price": "4500.00", ... } ] }'),
      BLANK(),

      H3("Test B — Search Products"),
      CODE("GET  http://localhost:8000/api/products/search/?q=gaming+mouse"),
      BLANK(),

      H3("Test C — Filter by Price + Category"),
      CODE("GET  http://localhost:8000/api/products/?category=gaming-mouse&min_price=1000&max_price=5000&ordering=price"),
      BLANK(),

      H3("Test D — Product Detail"),
      CODE("GET  http://localhost:8000/api/products/logitech-g502-hero/"),
      BLANK(),
      BOLD("Expected Response includes:"),
      bullet("product (full details)"),
      bullet("images (array of product images)"),
      bullet("variants (color/size options)"),
      bullet("specifications (technical specs)"),
      bullet("inventory (stock info)"),
      bullet("related_products (6 similar products)"),
      new Paragraph({ children: [new PageBreak()] }),

      // ══════════════════════════════════════════════════
      // SECTION 5 — CATEGORIES & BRANDS
      // ══════════════════════════════════════════════════
      H1("5. Module 3 — Categories & Brands"),
      endpointTable([
        ["GET", "/api/products/categories/",          "No", "List all top-level categories"],
        ["GET", "/api/products/categories/<slug>/",   "No", "Category detail + child categories"],
        ["GET", "/api/products/brands/",              "No", "List all active brands"],
      ]),
      BLANK(),

      H2("5.1  Test Cases"),
      H3("Test A — List Categories"),
      CODE("GET  http://localhost:8000/api/products/categories/"),
      BLANK(),
      BOLD("Expected Response:"),
      CODE('{ "success": true, "count": 7, "data": ['),
      CODE('  { "id": 1, "name": "Gaming Peripherals", "slug": "gaming-peripherals",'),
      CODE('    "children": [ { "name": "Gaming Mouse", ... } ] }, ... ] }'),
      BLANK(),

      H3("Test B — Category Detail"),
      CODE("GET  http://localhost:8000/api/products/categories/gaming-mouse/"),
      BLANK(),

      H3("Test C — List Brands"),
      CODE("GET  http://localhost:8000/api/products/brands/"),
      new Paragraph({ children: [new PageBreak()] }),

      // ══════════════════════════════════════════════════
      // SECTION 6 — CART API
      // ══════════════════════════════════════════════════
      H1("6. Module 4 — Cart API"),
      H2("6.1  Endpoints Overview"),
      endpointTable([
        ["GET",    "/api/cart/",                              "Optional", "View current cart"],
        ["POST",   "/api/cart/add/",                          "Optional", "Add item to cart"],
        ["PUT",    "/api/cart/items/<id>/",                   "Optional", "Update item quantity"],
        ["DELETE", "/api/cart/items/<id>/remove/",            "Optional", "Remove item from cart"],
        ["DELETE", "/api/cart/clear/",                        "Optional", "Clear entire cart"],
        ["POST",   "/api/cart/items/<id>/save-for-later/",    "Yes",      "Save item for later"],
        ["GET",    "/api/cart/saved/",                        "Yes",      "List saved for later"],
        ["POST",   "/api/cart/saved/<id>/move-to-cart/",      "Yes",      "Move saved item to cart"],
        ["GET",    "/api/cart/wishlist/",                     "Yes",      "View wishlist"],
        ["POST",   "/api/cart/wishlist/add/",                 "Yes",      "Add to wishlist"],
        ["DELETE", "/api/cart/wishlist/<id>/remove/",         "Yes",      "Remove from wishlist"],
        ["POST",   "/api/cart/wishlist/<id>/move-to-cart/",   "Yes",      "Move wishlist to cart"],
      ]),
      BLANK(),

      H2("6.2  Test Cases"),
      H3("Test A — View Cart (Guest)"),
      CODE("GET  http://localhost:8000/api/cart/"),
      P("No authentication needed. Works for guests via session."),
      BLANK(),

      H3("Test B — Add to Cart"),
      CODE("POST  http://localhost:8000/api/cart/add/"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{ "product_id": 1, "quantity": 2 }'),
      BLANK(),
      BOLD("With Variant:"),
      CODE('{ "product_id": 1, "variant_id": 3, "quantity": 1 }'),
      BLANK(),
      BOLD("Expected Response:"),
      CODE('{ "success": true, "message": "Gaming Mouse added to cart!",'),
      CODE('  "data": { "cart": { "total_items": 2, "total": "9000.00", "items": [...] } } }'),
      BLANK(),

      H3("Test C — Update Quantity"),
      CODE("PUT  http://localhost:8000/api/cart/items/1/"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{ "quantity": 3 }'),
      BLANK(),

      H3("Test D — Add to Wishlist"),
      CODE("POST  http://localhost:8000/api/cart/wishlist/add/"),
      CODE("Authorization: Bearer <access_token>"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{ "product_id": 1, "notes": "Buy on payday!" }'),
      new Paragraph({ children: [new PageBreak()] }),

      // ══════════════════════════════════════════════════
      // SECTION 7 — ORDERS API
      // ══════════════════════════════════════════════════
      H1("7. Module 5 — Orders API"),
      H2("7.1  Endpoints Overview"),
      endpointTable([
        ["GET",  "/api/orders/",                          "Yes",   "List my orders"],
        ["POST", "/api/orders/create/",                   "Yes",   "Place a new order from cart"],
        ["GET",  "/api/orders/<order_number>/",           "Yes",   "Get full order detail"],
        ["POST", "/api/orders/<order_number>/cancel/",    "Yes",   "Cancel an order"],
        ["GET",  "/api/orders/<order_number>/track/",     "Yes",   "Track order status timeline"],
        ["GET",  "/api/orders/admin/list/",               "Admin", "List all orders"],
        ["PUT",  "/api/orders/admin/<order_number>/",     "Admin", "Update order status"],
      ]),
      BLANK(),

      H2("7.2  Order Workflow"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2340, 7020],
        rows: [
          TH([{ t: "Status", w: 2340 }, { t: "Description", w: 7020 }]),
          TR([{ t: "pending",    w: 2340 }, { t: "Order placed, awaiting confirmation", w: 7020 }]),
          TR([{ t: "confirmed",  w: 2340 }, { t: "Order confirmed by admin", w: 7020 }], true),
          TR([{ t: "processing", w: 2340 }, { t: "Order being packed/prepared", w: 7020 }]),
          TR([{ t: "shipped",    w: 2340 }, { t: "Order dispatched with tracking number", w: 7020 }], true),
          TR([{ t: "delivered",  w: 2340 }, { t: "Order successfully delivered", w: 7020 }]),
          TR([{ t: "cancelled",  w: 2340 }, { t: "Order cancelled (only if pending/confirmed)", w: 7020 }], true),
        ]
      }),
      BLANK(),

      H2("7.3  Test Cases"),
      H3("Step 1 — Add Items to Cart First"),
      CODE("POST  http://localhost:8000/api/cart/add/"),
      CODE('{ "product_id": 1, "quantity": 1 }'),
      BLANK(),

      H3("Step 2 — Place Order (Cash on Delivery)"),
      CODE("POST  http://localhost:8000/api/orders/create/"),
      CODE("Authorization: Bearer <access_token>"),
      BLANK(),
      BOLD("Request Body (using saved address):"),
      CODE('{'),
      CODE('  "shipping_address_id": 1,'),
      CODE('  "payment_method":      "cod",'),
      CODE('  "customer_notes":      "Please call before delivery"'),
      CODE('}'),
      BLANK(),
      BOLD("Request Body (new address):"),
      CODE('{'),
      CODE('  "shipping_full_name":      "Test User",'),
      CODE('  "shipping_phone":          "+8801712345678",'),
      CODE('  "shipping_address_line1":  "123 Main Street",'),
      CODE('  "shipping_city":           "Dhaka",'),
      CODE('  "shipping_postal_code":    "1200",'),
      CODE('  "shipping_country":        "Bangladesh",'),
      CODE('  "payment_method":          "cod"'),
      CODE('}'),
      BLANK(),
      BOLD("Expected Response (201 Created):"),
      CODE('{ "success": true, "message": "Order placed successfully!",'),
      CODE('  "data": { "order_number": "ORD-20240115-A3F9", "status": "pending", "total": "4560.00", ... } }'),
      BLANK(),

      H3("Step 3 — Track Order"),
      CODE("GET  http://localhost:8000/api/orders/ORD-20240115-A3F9/track/"),
      CODE("Authorization: Bearer <access_token>"),
      BLANK(),
      BOLD("Expected Response includes timeline:"),
      CODE('{ "timeline": ['),
      CODE('    { "status": "pending",   "label": "Order Placed", "completed": true,  "current": true },'),
      CODE('    { "status": "confirmed", "label": "Confirmed",    "completed": false, "current": false },'),
      CODE('    ...'),
      CODE('  ] }'),
      BLANK(),

      H3("Step 4 — Admin Update Order Status"),
      CODE("PUT  http://localhost:8000/api/orders/admin/ORD-20240115-A3F9/"),
      CODE("Authorization: Bearer <admin_token>"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{ "status": "shipped", "tracking_number": "TRK123456", "tracking_url": "https://track.example.com/TRK123456" }'),
      new Paragraph({ children: [new PageBreak()] }),

      // ══════════════════════════════════════════════════
      // SECTION 8 — PAYMENTS API
      // ══════════════════════════════════════════════════
      H1("8. Module 6 — Payments API"),
      H2("8.1  Endpoints Overview"),
      endpointTable([
        ["GET",    "/api/payments/gateways/",            "No",  "List active payment gateways"],
        ["POST",   "/api/payments/initiate/",            "Yes", "Start a payment"],
        ["POST",   "/api/payments/verify/",              "Yes", "Verify payment status"],
        ["GET",    "/api/payments/",                     "Yes", "My payment history"],
        ["GET",    "/api/payments/<payment_number>/",    "Yes", "Payment detail"],
        ["POST",   "/api/payments/refund/",              "Yes", "Request a refund"],
        ["GET",    "/api/payments/methods/",             "Yes", "Saved payment methods"],
        ["POST",   "/api/payments/sslcommerz/success/",  "No",  "SSLCommerz success callback"],
        ["POST",   "/api/payments/sslcommerz/fail/",     "No",  "SSLCommerz fail callback"],
        ["POST",   "/api/payments/sslcommerz/ipn/",      "No",  "SSLCommerz IPN"],
        ["POST",   "/api/payments/stripe/webhook/",      "No",  "Stripe webhook"],
      ]),
      BLANK(),

      H2("8.2  Test Cases"),
      H3("Test A — Cash on Delivery"),
      CODE("POST  http://localhost:8000/api/payments/initiate/"),
      CODE("Authorization: Bearer <access_token>"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{ "order_number": "ORD-20240115-A3F9", "gateway_name": "cod" }'),
      BLANK(),
      BOLD("Expected Response:"),
      CODE('{ "success": true, "message": "Order confirmed! Please pay upon delivery.",'),
      CODE('  "data": { "payment_type": "cod", "order_number": "ORD-20240115-A3F9", "amount": "4560.00" } }'),
      BLANK(),

      H3("Test B — SSLCommerz (Bangladesh)"),
      CODE("POST  http://localhost:8000/api/payments/initiate/"),
      CODE("Authorization: Bearer <access_token>"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{ "order_number": "ORD-20240115-A3F9", "gateway_name": "sslcommerz", "customer_phone": "+8801712345678" }'),
      BLANK(),
      BOLD("Expected Response:"),
      CODE('{ "success": true, "data": { "payment_type": "sslcommerz",'),
      CODE('  "redirect_url": "https://sandbox.sslcommerz.com/...", "amount": "4560.00" } }'),
      P("→ Redirect the user to the redirect_url to complete payment"),
      BLANK(),

      H3("Test C — Request Refund"),
      CODE("POST  http://localhost:8000/api/payments/refund/"),
      CODE("Authorization: Bearer <access_token>"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{'),
      CODE('  "payment_number": "PAY-20240115-B2G8",'),
      CODE('  "reason":         "customer_request",'),
      CODE('  "notes":          "Product not as described"'),
      CODE('}'),
      BLANK(),
      BOLD("Expected Response:"),
      CODE('{ "success": true, "message": "Refund request submitted. We will process it within 3-5 business days." }'),
      new Paragraph({ children: [new PageBreak()] }),

      // ══════════════════════════════════════════════════
      // SECTION 9 — REVIEWS API
      // ══════════════════════════════════════════════════
      H1("9. Module 7 — Reviews API"),
      H2("9.1  Endpoints Overview"),
      endpointTable([
        ["GET",    "/api/reviews/products/<id>/",         "No",  "Get product reviews"],
        ["GET",    "/api/reviews/products/<id>/summary/", "No",  "Ratings summary (stars breakdown)"],
        ["GET",    "/api/reviews/can-review/<id>/",       "Yes", "Check if user can review product"],
        ["POST",   "/api/reviews/create/",                "Yes", "Write a review"],
        ["GET",    "/api/reviews/my-reviews/",            "Yes", "My reviews"],
        ["GET",    "/api/reviews/<id>/",                  "No",  "Review detail"],
        ["PUT",    "/api/reviews/<id>/",                  "Yes", "Update my review"],
        ["DELETE", "/api/reviews/<id>/",                  "Yes", "Delete my review"],
        ["POST",   "/api/reviews/<id>/vote/",             "Yes", "Vote helpful/not helpful"],
        ["POST",   "/api/reviews/<id>/report/",           "Yes", "Report inappropriate review"],
      ]),
      BLANK(),

      H2("9.2  Test Cases"),
      H3("Test A — Get Product Reviews"),
      CODE("GET  http://localhost:8000/api/reviews/products/1/"),
      BLANK(),
      BOLD("With filters:"),
      CODE("GET  http://localhost:8000/api/reviews/products/1/?rating=5"),
      CODE("GET  http://localhost:8000/api/reviews/products/1/?verified_only=true"),
      CODE("GET  http://localhost:8000/api/reviews/products/1/?ordering=helpful_count"),
      BLANK(),
      BOLD("Expected Response includes:"),
      bullet("ratings_summary (average, star breakdown, percentages)"),
      bullet("data (array of approved reviews)"),
      bullet("Each review shows partial user name for privacy"),
      BLANK(),

      H3("Test B — Check If Can Review"),
      CODE("GET  http://localhost:8000/api/reviews/can-review/1/"),
      CODE("Authorization: Bearer <access_token>"),
      BLANK(),
      BOLD("Expected Response:"),
      CODE('{ "success": true, "can_review": true, "is_verified_purchase": false,'),
      CODE('  "message": "You can review this product." }'),
      BLANK(),

      H3("Test C — Write a Review"),
      CODE("POST  http://localhost:8000/api/reviews/create/"),
      CODE("Authorization: Bearer <access_token>"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{'),
      CODE('  "product":        1,'),
      CODE('  "title":          "Amazing gaming mouse!",'),
      CODE('  "body":           "This mouse is incredibly precise and comfortable...",'),
      CODE('  "rating":         5,'),
      CODE('  "quality_rating": 5,'),
      CODE('  "value_rating":   4'),
      CODE('}'),
      BLANK(),
      BOLD("Expected Response:"),
      CODE('{ "success": true,'),
      CODE('  "message": "Review submitted! It will be published after moderation." }'),
      BLANK(),

      H3("Test D — Vote on Review"),
      CODE("POST  http://localhost:8000/api/reviews/1/vote/"),
      CODE("Authorization: Bearer <access_token>"),
      BLANK(),
      BOLD("Request Body:"),
      CODE('{ "vote": "helpful" }'),
      P("→ Vote again with same value to toggle it off. Vote with 'not_helpful' to switch."),
      new Paragraph({ children: [new PageBreak()] }),

      // ══════════════════════════════════════════════════
      // SECTION 10 — ERROR REFERENCE
      // ══════════════════════════════════════════════════
      H1("10. Error Reference"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [1560, 3120, 4680],
        rows: [
          TH([{ t: "HTTP Code", w: 1560 }, { t: "Meaning", w: 3120 }, { t: "Common Cause / Fix", w: 4680 }]),
          TR([{ t: "400", w: 1560, bold: true, color: "E74C3C" }, { t: "Bad Request", w: 3120 }, { t: "Missing or invalid fields in request body", w: 4680 }]),
          TR([{ t: "401", w: 1560, bold: true, color: "E74C3C" }, { t: "Unauthorized", w: 3120 }, { t: "Missing or expired access token — login again", w: 4680 }], true),
          TR([{ t: "403", w: 1560, bold: true, color: "E67E22" }, { t: "Forbidden", w: 3120 }, { t: "Not enough permissions (e.g. non-admin on admin route)", w: 4680 }]),
          TR([{ t: "404", w: 1560, bold: true, color: "E67E22" }, { t: "Not Found", w: 3120 }, { t: "Resource doesn't exist or belongs to another user", w: 4680 }], true),
          TR([{ t: "405", w: 1560, bold: true, color: "E67E22" }, { t: "Method Not Allowed", w: 3120 }, { t: "Wrong HTTP method (e.g. GET instead of POST)", w: 4680 }]),
          TR([{ t: "422", w: 1560, bold: true, color: "9B59B6" }, { t: "Validation Error", w: 3120 }, { t: "Data failed validation (check errors field in response)", w: 4680 }], true),
          TR([{ t: "500", w: 1560, bold: true, color: "C0392B" }, { t: "Server Error", w: 3120 }, { t: "Backend error — check Django console logs", w: 4680 }]),
        ]
      }),
      BLANK(),

      H2("10.1  Common Error Response"),
      CODE('{ "success": false, "message": "Login failed.",'),
      CODE('  "errors": { "email": ["No account found with this email."] } }'),
      new Paragraph({ children: [new PageBreak()] }),

      // ══════════════════════════════════════════════════
      // SECTION 11 — TESTING CHECKLIST
      // ══════════════════════════════════════════════════
      H1("11. Testing Checklist"),
      P("Use this checklist to verify all modules are working correctly:"),
      BLANK(),

      H2("Module 1 — Authentication"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [780, 5580, 1500, 1500],
        rows: [
          TH([{ t: "#", w: 780 }, { t: "Test", w: 5580 }, { t: "Expected", w: 1500 }, { t: "Status", w: 1500 }]),
          ...([
            ["1", "Register new user account", "201 Created"],
            ["2", "Login with correct credentials", "200 + tokens"],
            ["3", "Login with wrong password", "400 Error"],
            ["4", "Get profile with valid token", "200 + user data"],
            ["5", "Get profile without token", "401 Unauthorized"],
            ["6", "Update profile fields", "200 + updated data"],
            ["7", "Change password", "200 Success"],
            ["8", "Add shipping address", "201 Created"],
            ["9", "Set address as default", "200 Success"],
            ["10", "Refresh access token", "200 + new token"],
            ["11", "Logout (blacklist token)", "200 Success"],
          ]).map((r, i) => TR([
            { t: r[0], w: 780, bold: true },
            { t: r[1], w: 5580 },
            { t: r[2], w: 1500 },
            { t: "☐ Pass  ☐ Fail", w: 1500 },
          ], i % 2 === 1))
        ]
      }),
      BLANK(),

      H2("Module 2 — Products"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [780, 5580, 1500, 1500],
        rows: [
          TH([{ t: "#", w: 780 }, { t: "Test", w: 5580 }, { t: "Expected", w: 1500 }, { t: "Status", w: 1500 }]),
          ...([
            ["1", "List all products (paginated)", "200 + list"],
            ["2", "Search products by keyword", "200 + filtered"],
            ["3", "Filter by price range", "200 + filtered"],
            ["4", "Filter by category slug", "200 + filtered"],
            ["5", "Filter by brand slug", "200 + filtered"],
            ["6", "Filter in_stock=true", "200 + in-stock only"],
            ["7", "Get featured products", "200 + featured list"],
            ["8", "Get new arrivals", "200 + new list"],
            ["9", "Get product detail by slug", "200 + full detail"],
            ["10", "Verify view count increments", "view_count +1"],
          ]).map((r, i) => TR([
            { t: r[0], w: 780, bold: true },
            { t: r[1], w: 5580 },
            { t: r[2], w: 1500 },
            { t: "☐ Pass  ☐ Fail", w: 1500 },
          ], i % 2 === 1))
        ]
      }),
      BLANK(),

      H2("Module 3 — Cart & Wishlist"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [780, 5580, 1500, 1500],
        rows: [
          TH([{ t: "#", w: 780 }, { t: "Test", w: 5580 }, { t: "Expected", w: 1500 }, { t: "Status", w: 1500 }]),
          ...([
            ["1", "View empty cart (guest)", "200 + empty cart"],
            ["2", "Add product to cart", "200 + cart updated"],
            ["3", "Add same product again (qty increments)", "200 + qty +1"],
            ["4", "Update cart item quantity", "200 + updated"],
            ["5", "Remove item from cart", "200 + removed"],
            ["6", "Add to wishlist", "201 Created"],
            ["7", "Move wishlist item to cart", "200 + in cart"],
            ["8", "Save cart item for later", "200 + saved"],
            ["9", "Clear entire cart", "200 + empty"],
          ]).map((r, i) => TR([
            { t: r[0], w: 780, bold: true },
            { t: r[1], w: 5580 },
            { t: r[2], w: 1500 },
            { t: "☐ Pass  ☐ Fail", w: 1500 },
          ], i % 2 === 1))
        ]
      }),
      BLANK(),

      H2("Module 4 — Orders"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [780, 5580, 1500, 1500],
        rows: [
          TH([{ t: "#", w: 780 }, { t: "Test", w: 5580 }, { t: "Expected", w: 1500 }, { t: "Status", w: 1500 }]),
          ...([
            ["1", "Place order with COD (cart has items)", "201 + order number"],
            ["2", "Place order with empty cart", "400 Error"],
            ["3", "View order list", "200 + orders"],
            ["4", "View order detail", "200 + full detail"],
            ["5", "Track order timeline", "200 + timeline"],
            ["6", "Cancel pending order", "200 + cancelled"],
            ["7", "Cancel delivered order (should fail)", "400 Error"],
            ["8", "Admin update order to shipped", "200 + updated"],
          ]).map((r, i) => TR([
            { t: r[0], w: 780, bold: true },
            { t: r[1], w: 5580 },
            { t: r[2], w: 1500 },
            { t: "☐ Pass  ☐ Fail", w: 1500 },
          ], i % 2 === 1))
        ]
      }),
      BLANK(),

      H2("Module 5 — Payments"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [780, 5580, 1500, 1500],
        rows: [
          TH([{ t: "#", w: 780 }, { t: "Test", w: 5580 }, { t: "Expected", w: 1500 }, { t: "Status", w: 1500 }]),
          ...([
            ["1", "List available payment gateways", "200 + gateways"],
            ["2", "Initiate COD payment", "200 + confirmed"],
            ["3", "Initiate SSLCommerz payment", "200 + redirect_url"],
            ["4", "View payment history", "200 + list"],
            ["5", "Request refund", "201 + refund record"],
          ]).map((r, i) => TR([
            { t: r[0], w: 780, bold: true },
            { t: r[1], w: 5580 },
            { t: r[2], w: 1500 },
            { t: "☐ Pass  ☐ Fail", w: 1500 },
          ], i % 2 === 1))
        ]
      }),
      BLANK(),

      H2("Module 6 — Reviews"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [780, 5580, 1500, 1500],
        rows: [
          TH([{ t: "#", w: 780 }, { t: "Test", w: 5580 }, { t: "Expected", w: 1500 }, { t: "Status", w: 1500 }]),
          ...([
            ["1", "Get product reviews (public)", "200 + reviews + summary"],
            ["2", "Get ratings summary breakdown", "200 + star counts"],
            ["3", "Check can-review (not reviewed yet)", "can_review: true"],
            ["4", "Submit a review", "201 + pending moderation"],
            ["5", "Submit duplicate review (should fail)", "400 Error"],
            ["6", "Vote helpful on review", "200 + count updated"],
            ["7", "Vote again (toggle off)", "200 + vote removed"],
            ["8", "Report a review", "201 Created"],
            ["9", "Admin approve review in admin panel", "Status = approved"],
          ]).map((r, i) => TR([
            { t: r[0], w: 780, bold: true },
            { t: r[1], w: 5580 },
            { t: r[2], w: 1500 },
            { t: "☐ Pass  ☐ Fail", w: 1500 },
          ], i % 2 === 1))
        ]
      }),
      BLANK(),

      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 480, after: 240 },
        border: { top: { style: BorderStyle.SINGLE, size: 6, color: "2E75B6", space: 1 } },
        children: [new TextRun({ text: "End of API Testing Guide", bold: true, color: "2E75B6", size: 24 })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "For issues, check the Django console logs or contact the development team.", italics: true, color: "777777" })]
      }),
    ]
  }]
});

Packer.toBuffer(doc).then(buf => {
  // This will save the file in the same folder where your script is located
  fs.writeFileSync("API_Testing_Guide.docx", buf);
  console.log("Document created successfully!");
});
