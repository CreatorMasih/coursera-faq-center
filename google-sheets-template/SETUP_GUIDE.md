# Google Sheets CMS Setup Guide

The Coursera Student Help Center uses **Google Sheets API v4 (Service Account)** as its single source of truth. Without credentials, the app runs seamlessly in **Demo Mode** (`data/demo-store.json`). As soon as you add the 3 Google environment variables, it switches automatically to **Live Google Sheets Mode**.

---

## Step 1: Create Your Google Sheet & Import the Templates

Create a new Google Sheet named **Coursera Student Help Center CMS** and create the following **10 tabs** (exact tab names, case-sensitive). You can import the ready-to-use CSV files in this `google-sheets-template/` folder via **File → Import → Upload → Insert new sheet(s)** and rename each tab to match:

1. `Site_Settings` (`01_Site_Settings.csv`) — Co-branded Zuvy × Dell Aspire Scholar logos, colours, hero text
2. `Categories` (`02_Categories.csv`)
3. `FAQs` (`03_FAQs.csv`)
4. `Courses` (`04_Courses.csv`)
5. `Guides` (`05_Guides.csv`)
6. `Resources` (`06_Resources.csv`)
7. `Announcements` (`07_Announcements.csv`)
8. `Support_Contacts` (`08_Support_Contacts.csv`)
9. `Feedback` (`09_Feedback.csv`)
10. `Search_Logs` (`10_Search_Logs.csv`)
11. `Onboarding_Steps` (`11_Onboarding_Steps.csv`) — Day-1 student checklist steps on the homepage

### Key Column Conventions
- **`programme`**: Use `all` for content shared across both Zuvy & Dell Aspire Scholar, `zuvy` for Zuvy-only, or `dell-aspire` for Dell Aspire-only.
- **`status`**: Use `published` to show on the student site, or `draft` to hide from students (drafts are filtered out on the server and never sent to the browser).
- **`keywords`**: Comma-separated English and Hinglish search phrases (e.g., `passward, password bhul gaya, login issue`).
- **`recommendation_type`** (Courses): Must be `Mandatory`, `Recommended`, or `Optional`.

---

## Step 2: Create a Google Cloud Service Account (Free)

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Open **APIs & Services → Library**, search for **Google Sheets API**, and click **Enable**.
3. Open **IAM & Admin → Service Accounts → Create Service Account**.
   - Name: `coursera-help-center-cms`
   - Click **Create and Continue → Done**.
4. Click the newly created Service Account → **Keys → Add Key → Create new key → JSON**.
5. Copy the `client_email` and `private_key` from the downloaded JSON file.
6. Open your Google Sheet, click **Share**, paste the `client_email`, and grant **Editor** access.

---

## Step 3: Add Environment Variables

Add these to `.env.local` (or Vercel Project Settings → Environment Variables):

```env
GOOGLE_SHEET_ID=your-spreadsheet-id-from-url
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
REVALIDATE_SECRET=your-random-secret
```

Restart the server (or redeploy). The Admin Dashboard will immediately display **Mode: Live Google Sheets**.

---

## Step 4 (Optional): Instant Auto-Refresh When Editing Directly in Google Sheets

By default, changes made in Google Sheets appear automatically within **5 minutes** (or instantly when clicking **Sync Now** in `/admin`). For instant push updates when editing directly in the spreadsheet:

1. In Google Sheets, open **Extensions → Apps Script**.
2. Paste:

```javascript
function onEditTrigger() {
  UrlFetchApp.fetch("https://YOUR_DOMAIN/api/revalidate", {
    method: "post",
    contentType: "application/json",
    headers: { "x-revalidate-secret": "YOUR_REVALIDATE_SECRET" },
    muteHttpExceptions: true
  });
}
```

3. Go to **Triggers (clock icon) → Add Trigger → `onEditTrigger` → From spreadsheet → On edit**.
