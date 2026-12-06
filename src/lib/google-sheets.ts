import "server-only";
import { google } from "googleapis";

type SpreadsheetLead = {
  name: string;
  email: string;
  company: string | null;
  website: string | null;
  location: string | null;
  service: string | null;
  budget: string | null;
  timeline: string | null;
  details: string;
  source: string;
};

export async function appendLeadToGoogleSheet(lead: SpreadsheetLead, leadId: string) {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!spreadsheetId || !clientEmail || !privateKey) {
    return { configured: false, synced: false };
  }

  try {
    const auth = new google.auth.GoogleAuth({
      credentials: { client_email: clientEmail, private_key: privateKey },
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    const sheets = google.sheets({ version: "v4", auth });
    const sheetName = process.env.GOOGLE_SHEETS_SHEET_NAME || "Inquiries";
    const range = `'${sheetName.replace(/'/g, "''")}'!A:L`;

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        majorDimension: "ROWS",
        values: [[
          new Date().toISOString(),
          leadId,
          lead.name,
          lead.email,
          lead.company ?? "",
          lead.website ?? "",
          lead.location ?? "",
          lead.service ?? "",
          lead.budget ?? "",
          lead.timeline ?? "",
          lead.details,
          lead.source,
        ]],
      },
    });
    return { configured: true, synced: true };
  } catch {
    // Keep the CRM as the source of truth if Google Sheets is temporarily unavailable.
    console.error("Google Sheets lead sync failed", { leadId });
    return { configured: true, synced: false };
  }
}
