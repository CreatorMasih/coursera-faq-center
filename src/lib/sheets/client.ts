import { google, type sheets_v4 } from "googleapis";

export const SHEET_TABS = {
  settings: "Site_Settings",
  categories: "Categories",
  faqs: "FAQs",
  courses: "Courses",
  guides: "Guides",
  onboardingSteps: "Onboarding_Steps",
  resources: "Resources",
  announcements: "Announcements",
  supportContacts: "Support_Contacts",
  feedback: "Feedback",
  searchLogs: "Search_Logs",
} as const;

function resolveSheetId(): string {
  return (
    process.env.GOOGLE_SHEET_ID?.trim() ||
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim() ||
    ""
  );
}

function resolvePrivateKey(): string {
  const raw =
    process.env.GOOGLE_PRIVATE_KEY?.trim() ||
    process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim() ||
    "";
  return raw.replace(/\\n/g, "\n");
}

export function isGoogleSheetsConfigured(): boolean {
  return Boolean(
    resolveSheetId() &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() &&
      resolvePrivateKey()
  );
}

let cachedClient: sheets_v4.Sheets | null = null;

export function getSheetsClient(): sheets_v4.Sheets {
  if (cachedClient) return cachedClient;

  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const privateKey = resolvePrivateKey();

  if (!email || !privateKey) {
    throw new Error("Google Sheets Service Account credentials are not configured.");
  }

  const auth = new google.auth.JWT({
    email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  cachedClient = google.sheets({ version: "v4", auth });
  return cachedClient;
}

export function getSheetId(): string {
  const id = resolveSheetId();
  if (!id) throw new Error("GOOGLE_SHEET_ID is not configured.");
  return id;
}

export function rowsToObjects(
  rows?: (string | number | boolean)[][] | null
): Record<string, string>[] {
  if (!rows || rows.length < 2) return [];
  const headers = rows[0].map((h) => String(h ?? "").trim());
  return rows
    .slice(1)
    .filter((row) => row.some((cell) => String(cell ?? "").trim() !== ""))
    .map((row) => {
      const obj: Record<string, string> = {};
      headers.forEach((header, idx) => {
        if (!header) return;
        obj[header] = String(row[idx] ?? "").trim();
      });
      return obj;
    });
}

export async function batchReadTabs(
  tabNames: string[]
): Promise<Record<string, Record<string, string>[]>> {
  const sheets = getSheetsClient();
  const spreadsheetId = getSheetId();

  const response = await sheets.spreadsheets.values.batchGet({
    spreadsheetId,
    ranges: tabNames.map((t) => `${t}!A1:Z2000`),
  });

  const result: Record<string, Record<string, string>[]> = {};
  const valueRanges = response.data.valueRanges ?? [];

  tabNames.forEach((tab, idx) => {
    const values = valueRanges[idx]?.values as string[][] | undefined;
    result[tab] = rowsToObjects(values);
  });

  return result;
}

export async function overwriteTab(
  tabName: string,
  headers: string[],
  rows: (string | number | boolean)[][]
): Promise<void> {
  const sheets = getSheetsClient();
  const spreadsheetId = getSheetId();

  await sheets.spreadsheets.values.clear({
    spreadsheetId,
    range: `${tabName}!A1:Z2000`,
  });

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${tabName}!A1`,
    valueInputOption: "RAW",
    requestBody: {
      values: [headers, ...rows],
    },
  });
}

export async function appendTabRow(
  tabName: string,
  values: (string | number | boolean)[]
): Promise<void> {
  const sheets = getSheetsClient();
  const spreadsheetId = getSheetId();

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${tabName}!A1`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [values],
    },
  });
}
