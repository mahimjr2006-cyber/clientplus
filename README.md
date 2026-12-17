# ClientPulse CRM Website

A responsive, browser-ready business CRM website built with **React 18**, **HTML**, **CSS**, and **JavaScript**, featuring a clean blue-and-white theme and automatic browser `localStorage` persistence. **No Node.js or build step required.**

## Modules Included

- **Login & Account Access**: Sign In and Create Account tabs, inline validation, show/hide password toggle, "Keep me signed in" persistence (`localStorage` / `sessionStorage`), and Quick Demo Access (`admin@clientpulse.io` / `ClientPulse123!`).
- **Dashboard**: Hero welcome banner, KPI cards (Total Clients, Total Leads, Converted Leads, Pending Follow-ups), interactive SVG charts (Lead Pipeline by Status, Lead Acquisition Sources donut chart, Follow-up Workload bar chart), Pending Follow-ups Queue, and Recently Registered Clients.
- **Client Registration**: Add, edit, delete, and search clients by name, phone, email, and company with full form validation.
- **Lead Tracking**: Add, edit, delete, search, and filter leads by source and status (`New`, `Contacted`, `Interested`, `Converted`, `Lost`), update status inline, and convert leads into clients in one click.
- **Follow-up Management**: Schedule and manage client follow-ups with date, client name, notes, and `Pending` / `Completed` status, plus overdue detection and status tabs.
- **Reports**: Client Reports, Lead Conversion Reports, and Follow-up Reports with CSV export and print support.

## How to Run Locally

### Option 1: Open Directly in Browser
1. Open `index.html` directly in Chrome, Edge, or Firefox (internet access is needed for the React 18 CDN scripts).

### Option 2: Serve with Python Local Web Server
1. Open a terminal in the project root folder:
   ```bash
   python -m http.server 8000
   ```
2. Open `http://localhost:8000` in your browser.

## Deploying on GitHub Pages

Because ClientPulse CRM requires no build step, you can host it for free on GitHub Pages:
1. Push all files to a GitHub repository.
2. Go to **Settings → Pages** in your repository.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
