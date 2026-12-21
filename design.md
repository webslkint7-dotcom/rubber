# RubberNeu — Design & Architecture Specification (`design.md`)

**Brand:** RubberNeu (*"Everything About Rubber."*)  
**Architecture:** Decoupled Modular Monolith (React + Vite + Tailwind CSS / Node.js + Express + TypeScript + MySQL)  
**Primary Currency:** Sri Lankan Rupees (`Rs.` / `LKR`)

---

## 1. Visual Style & Design System

### Aesthetic Direction
Modern Swiss-industrial precision meets clean technical editorial:
- Full-width (`w-full`) responsive layouts with crisp hairline borders (`#E2E8F0`), generous whitespace, and elevated white cards (`#FFFFFF`) over a soft cool-gray canvas (`#F8FAFC`).
- High-contrast photography (`.webp` industrial, laboratory, and product imagery) paired with technical engineering schematics (`.svg`).
- Tabular numerals (`tabular-nums`) for all `Rs.` prices, ISBNs, standard codes (`ISO`, `ASTM`, `MIL`), dates, and inventory counts.

### Color Palette
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `industrial-slate` | `#0F172A` | Primary ink, navigation bar, table headers, hero overlays |
| `industrial-charcoal` | `#1E293B` | Secondary dark surfaces, hover states |
| `industrial-amber` | `#D97706` / `#F59E0B` | Primary CTAs, active tabs, badges, News Writer highlights |
| `industrial-steel` | `#1E3A8A` | Search button, standard codes, technical links |
| `industrial-teal` | `#0F766E` | Category accents, secondary technical badges |
| `industrial-border` | `#E2E8F0` | 1px hairline card and table borders |
| `industrial-surface` | `#F8FAFC` | Page canvas and input backgrounds |

### Typography
- **Font Family:** `Plus Jakarta Sans` & `Inter` (`sans-serif`) loaded via Google Fonts in `client/index.html`.
- **Hierarchy:** Bold/Extrabold headings (`font-extrabold tracking-tight`), uppercase tracked section eyebrows (`text-xs font-bold uppercase tracking-wider`), and `text-xs` / `text-sm` body copy.

---

## 2. Global Navigation & Layout Shell

- **Sticky Header (`Navbar.tsx`)**:
  - **Top Utility Bar:** `RubberNeu` logo (`h-14 sm:h-20`, zero vertical padding), global unified search bar (`SearchBar.tsx` routing to `/search?q=...`), **Account** (`/account` or `/login`), **Wishlist** counter (`/bookstore?view=wishlist`), and **Shopping Cart** button with live item count & `Rs.` subtotal opening `CartDrawer`.
  - **Primary Navigation Row (13 Items):**
    `Technical Articles` | `Book Store` | `Raw Materials` | `Machine and Equipment` | `Rubber product manufactures` | `Laboratories` | `Standards` | `Rubber Products` | `Technical support` | `Conferences` | `News` | `Contact` | `Help`
  - **Mobile Drawer:** Collapsible, scrollable 1–2 column menu for narrow viewports (`overflow-x: hidden` on `html, body`).
- **Footer (`Footer.tsx`)**: 4-column industrial sitemap with links to **Privacy Policy** (`/privacy`) and **Terms of Use** (`/terms`).

---

## 3. Page & Module Designs

### Home Page (`/`)
1. **Full-Bleed Hero Banner:** Industrial manufacturing background photo with dark slate gradient overlay, headline, dual CTAs (*Explore Technical Articles* + *Browse Book Store*), and quick-access category pills.
2. **Featured Technical Articles:** 4-column card grid with `.webp` previews, category pill, title, and `author_or_source` directly beneath the title.
3. **Rubber Industry Ecosystem:** 6-card bento grid linking to Raw Materials, Processing & Testing Machinery, Manufacturers, Rubber Products, Testing Laboratories, and International Standards.
4. **Featured Book Store Row:** 4-column e-commerce cards with `.webp` covers, stock badges, floating Wishlist & Add to Cart buttons, and `Rs.` pricing.
5. **Bottom Split Feed:** Latest Rubber Industry News (clickable to `/news/:id`) on the left; Upcoming Conferences & Events on the right.

### Technical Articles Hub (`/articles`, `/articles/:category`, `/articles/:category/:slug`)
- **Category Tabs:** `All` | `Rubber Technology` | `Compounding` | `Testing & Characterization` | `Compliance` | `Sustainability`.
- **Split-Pane Technical Reader:** Left sticky pane with zoomable engineering schematic/diagram and PDF download button; right pane with author/source, publication date, summary, **Key Engineering Parameters** table, plain-text prose, and related briefs.

### Specialized Book Store (`/bookstore`)
- **2-Column E-Commerce Layout:**
  - **Left Collapsible Sidebar (`280px`):** *Hide out of stock* switch, Delivery & Collection counts, *By Price (Rs.)* min/max + Apply pill + presets, and Category / Publisher / Brand checkboxes with live counts (collapsible on mobile).
  - **Right Product Grid:** Multi-field search, sort dropdown (*Featured*, *Price: Low to High*, *Price: High to Low*, *Newest*), active filter chips, 4-column `BookCard` grid, and slide-over `CartDrawer` with server-validated `Rs.` checkout.

### Industry Directories (`/raw-materials`, `/equipment`, `/manufacturers`, `/products`, `/compounding-services`, `/laboratories`)
- 4-column visual cards with `.webp` photography, sub-category pill tabs, keyword search, allow-listed sorting, key spec preview, **SpecDrawer** slide-over, and **InquiryModal** (`Request Quote / Specs`).
- `/equipment` includes a segmented toggle between **Processing Equipment** and **Testing Equipment**.

### Standards Reference (`/standards`)
- Visual hero banner with discovery-only disclaimer (`FR-19`), issuing body filter pills (`BS ISO`, `ASTM`, `MIL`, `DTD`, `AMS`, `Fire`, `Other`), Grid/Table view toggle, official source links, and a flush right-edge **Quick View** drawer.

### Community, News & Technical Support (`/conferences`, `/news`, `/news/:id`, `/technical-support`, `/contact`, `/help`)
- **Conferences:** Separates **Upcoming Conferences & Events** from **Past Events Archive**.
- **Industry News:** Clickable cards opening `/news/:id` (`NewsDetailPage`) with full article body and source attribution.
- **Technical Support:** 3 visual specialty cards that pre-fill the support form, diagnostic checklist, quick-topic presets, and rate-limited submission to `POST /api/community/inquiries`.

### Authentication, User Dashboard & Admin Control Center (`/login`, `/register`, `/account`, `/admin`)
- **Sign In / Create Account (`AuthPage.tsx`):** Split-screen blueprint layout with **Customer / Buyer** vs **News Writer** account type selector, confirm password validation, and live password policy checklist.
- **User Dashboard (`AccountDashboardPage.tsx`):** Profile banner, KPI cards, Order History (`Rs.`), Saved Wishlist, **Write & Upload News** tab (for approved News Writers), and Security overview.
- **Admin Control Center (`AdminDashboardPage.tsx`):** Sidebar-driven RBAC workspace for **Overview**, **Products & Books** (add/stock/delete), **Orders**, **User Management** (role assignment & News Writer **Approve / Reject**), **Technical Articles**, **Industry Directory**, and **Inquiries Desk**.

---

## 4. Backend Architecture & Security Baseline

- **Modular Monolith (`/server/src/modules/`):** `auth`, `articles`, `bookstore`, `directory`, `standards`, `community`, `search`, and `admin` — each following `routes -> controller -> service -> repository`.
- **Database (`MySQL / MariaDB`):** Normalized `InnoDB` schema (`schema.sql`) with least-privilege `rubber_app` user (`SELECT, INSERT, UPDATE, DELETE` only) and 100% parameterized `mysql2/promise` queries.
- **Security Controls:**
  - Startup Zod environment validation (`env.ts`, rejecting `DB_USER=root`).
  - `helmet` CSP headers, origin-whitelisted `cors` (`credentials: true`), and `express-rate-limit` on `/api/auth`, `/api/community/inquiries`, and `/api`.
  - `argon2` (Argon2id) password hashing and `HttpOnly; SameSite=Lax` cookie-based JWT + rotating refresh tokens.
  - Transactional checkout using `SELECT ... FOR UPDATE` row locks and server-authoritative `price_lkr` calculation.
