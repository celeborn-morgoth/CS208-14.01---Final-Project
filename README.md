# CS208 Full Stack Final Project

# Anthony Magana

## Documentation

# Downtown Donuts — Website Prototype 

A responsive, full-stack web application prototype built for Downtown Donuts, donut and coffee shop . Built with Node.js, Express, Pug, MySQL, and CSS (no CSS frameworks) in strict adherence to the Downtown Donuts Brand Guidelines.


## Setup Instructions

Follow these steps to run the project:

### Prerequisites
 Node.js and **npm**
 MySQL or MariaDB server running locally

### Step-by-Step Installation
1. Clone the repository

2. Open it in Codespaces

3. Open up the Terminal and install npm dependencies in bash:

   npm install

4. Run the database setup script (which creates the database and `comments` table):

   bash setup_scripts/install_db.sh

4. Start the Express server:
   
   npm start

5. Open in your browser:

   Click on the popup to open in browser or the port it is running on in the ports tab for the terminal.


## Design Decisions

1. Intrinsic CSS Layouts Over Media-Query Breakpoints:
    Rather than writing rigid desktop/tablet/mobile `@media` breakpoints for every container, I designed the navigation bar, menu grids, About Us layout, and footer using intrinsic CSS (`flex-wrap`, `grid-template-columns: repeat(auto-fit, minmax(...))`, and `overflow-wrap: break-word`). This ensures cards and tables reflow smoothly across any viewport width—including split-screen windows—while keeping a minimal `@media` rule for mobile brand alignment.

2. Custom Inline SVG Brand Mark Over Static Raster Images:
    Instead of embedding a PNG/JPEG logo that could blur on high-DPI screens or fail to load if an asset path breaks, I built the Downtown Donuts half-donut emblem directly as an inline `<svg>` in `views/layout.pug` using the exact Saffron (`#F7C64A`) stroke color and accessible `<title>` metadata.

3. Post/Redirect/Get (PRG) Pattern with Client-Side `fetch()` Enhancement:
    Standard form submissions can either cause duplicate entries when a user refreshes the page or break completely if the server goes offline. Combining client-side `fetch()` interception (for instant double click locking and offline error alerts) with a serverm side `res.redirect('/comments?page=1')` ensures new comments appear immediately at the top of Page 1 without risking duplicate submissions on browser refresh.

4. Strict Brand Palette & Typography Hierarchy:
    Per the Downtown Donuts Style Guide, **Dark Green (`#10291D`)** anchors the header, hero banner, page headers, and footer, accented by **Saffron (`#F7C64A`)** dividing lines and borders. **Seasalt (`#F7F7F7`)** with **Black (`#000000`)** text provides high-contrast readability across content sections, avoiding black backgrounds entirely. **Italianno Regular** is reserved strictly for the *Downtown Donuts* company title, while **Montserrat Regular** is used across all headings, menus, forms, and body copy.

5. Scannable Menu Architecture & Persistent Online Ordering:
    Rather than simply embedding a static PDF that is difficult to read on mobile phones, I structured the `/menu` page into semantic HTML cards and a sized Coffee pricing table (`SM` / `MD` / `LG`) alongside global footer buttons for **UberEats**, **DoorDash**, and **GrubHub** so customers can order from any page.


## Edge Cases

The Customer Comments feature (`/comments`) handles all required error states and edge cases across both the client (`public/javascripts/comments.js`) and server (`routes/index.js`):

1. Unreachable Server / API Outage:
    Comment submissions are intercepted via `fetch()` in `comments.js`. If the Express server is offline or a network error occurs, the `catch` block catches the failure and injects a friendly alert banner (`role="alert"`) telling the user the server is unreachable rather than crashing or showing a browser error page. In addition, `views/error.pug` suppresses raw stack traces on 404/500 responses.
2. Whitespace-Only Submissions:
    Both the client script and the `POST /comments` route run `.trim()` on `author` and `comment_text`. If either field is empty or contains only spaces/newlines, the server rejects the request with HTTP `400` and renders a clear validation message explaining that whitespace-only submissions are not allowed.
3. Extremely Long Input (e.g., 10,000 Characters):
    Inputs enforce `maxlength="60"` (name) and `maxlength="500"` (comment) in HTML, display a live character counter (`0 / 500 characters`) in JavaScript, and re-validate string length on the server (`rawComment.length > 500`) before executing any SQL query. Oversized payloads return a friendly `400` error message while preserving the user's draft text so they can shorten it.
4. Rapid Double-Clicking on Submit:
    In `comments.js`, an `isSubmitting` boolean guard locks the submission handler on the first click, immediately disables `#submit-comment-btn`, and updates its text to `"Posting..."` until the request completes. On the server side, `POST /comments` follows the **Post/Redirect/Get** pattern (`res.redirect('/comments?page=1')`) so refreshing the page never creates duplicate entries.


## Challenges & Learnings

1. Transitioning from Starter TODO Queries to Paginated Comments:
    What happened: The starter repository queried a `todos` table on `GET /` and rendered all rows at once. When adapting the backend for Downtown Donuts, loading every comment on a single page violated the 10 item pagination requirement, and out of range page numbers (e.g., `/comments?page=99`) caused empty or broken views.
   
    What didn't work & how it was solved: Initially, slicing an array in Pug templates still fetched the entire table from MySQL. Switching to a two-step SQL query (`SELECT COUNT(*) AS total` followed by `SELECT ... LIMIT ? OFFSET ?`) combined with `Math.max` / `Math.min` page clamping ensured only 10 rows are queried per page and invalid page parameters safely clamp to valid bounds.

2. Preventing Duplicate Submissions While Preserving Server-Rendered Error States:
    What happened: Disabling the submit button via an inline `onclick` attribute caused browsers to cancel the native form `POST` before the request left the page.
   
    What didn't work & how it was solved: Moving submission handling into an async `submit` event listener in `public/javascripts/comments.js` using `fetch()` and `URLSearchParams` allowed me to lock the button immediately (`isSubmitting = true`), parse any server-rendered `.alert-error` message cleanly if validation failed, and redirect to `/comments?page=1` on success.

3. Pug Template Inheritance & URL Formatting Pitfalls:
    What happened: Early in development, placing the base `doctype html` wrapper inside `views/index.pug` instead of `views/layout.pug` caused duplicate markup when child templates used `extends layout`, and mistyped URLs (`googleapis.com` and `w3.org`) prevented Google Fonts and the inline SVG logo from rendering.
    
    What didn't work & how it was solved: I consolidated the shared HTML shell, `<head>` metadata, navigation, and footer strictly inside `views/layout.pug`, verified full `https://www.googleapis.com` and `http://www.w3.org` strings, and kept child templates (`index.pug`, `menu.pug`, `about.pug`, `comments.pug`) focused solely on `block content`.

4. Resolving Conflicting CSS Specificity & Preventing Layout Overflow:
    What happened: While adding the SVG logo beside the brand text, an earlier `.brand-link` rule (`flex-direction: column`) conflicted with the updated horizontal logo layout (`flex-direction: row`), and testing long unbroken comment strings risked stretching comment cards horizontally on mobile screens.
   
    What didn't work & how it was solved:** Auditing `public/stylesheets/style.css` to remove duplicate selectors fixed the header alignment, and adding `overflow-wrap: break-word` to `.comment-body` ensured long strings wrap cleanly inside card boundaries.

## Citations

 Downtown Donuts Style Guide & Menu PDF (CS208 Course Materials): Provided client brand guidelines, color palette (`#10291D`, `#F7C64A`, `#F7F7F7`, `#000000`), typography rules, and menu items/pricing.

 CS208 Full-Stack Starter Repository (`shanep/CS208-full-stack`): Course starter code providing the Express generator structure, `app.js` configuration, and `setup_scripts/` MySQL initialization pattern.
 
 Google Fonts (`Italianno` & `Montserrat`):** [https://www.google.com](https://www.google.com) — Used to load the brand typefaces specified in the Downtown Donuts Style Guide.

 W3C SVG Specification: [https://www.w3.org](https://www.w3.org) — Referenced for inline `<svg>` path arcs (`A`), line elements, and accessible `<title>` / `aria-labelledby` attributes.

 Express.js & Pug Documentation: [https://expressjs.com](https://www.expressjs.com) and [https://www.pugjs.org](https://www.pugjs.org) — Referenced for routing, `express.urlencoded()` body parsing, and template inheritance (`extends` / `block`).
 
 MySQL / `mysql2` Parameterized Queries Documentation: [https://www.mysql.com](https://www.mysql.com) — Referenced for `LIMIT`/`OFFSET` pagination, `TIMESTAMP DEFAULT CURRENT_TIMESTAMP`, and `?` placeholder escaping against SQL injection.
 
 MDN Web Docs (CSS Grid, Flexbox, Fetch API & Accessibility): [https://www.mozilla.org](https://www.mozilla.org) — Referenced for intrinsic `auto-fit`/`minmax()` grid layouts, `URLSearchParams` with `fetch()`, `DOMParser`, and ARIA / `:focus-visible` keyboard navigation patterns.
