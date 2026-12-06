import "server-only";
import { google } from "googleapis";

type SpreadsheetLead = {
  name: string;
  email: string;
  phone: string;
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
    let sheetName = process.env.GOOGLE_SHEETS_SHEET_NAME || "Inquiries";
    const tabId = process.env.GOOGLE_SHEETS_TAB_ID;
    if (tabId) {
      const spreadsheet = await sheets.spreadsheets.get({
        spreadsheetId,
        fields: "sheets.properties",
      });
      const tab = spreadsheet.data.sheets?.find((item) => item.properties?.sheetId === Number(tabId));
      if (!tab?.properties?.title) throw new Error("Configured Google Sheets tab was not found.");
      sheetName = tab.properties.title;
    }
    const range = `'${sheetName.replace(/'/g, "''")}'!A:M`;
    const headerRange = `'${sheetName.replace(/'/g, "''")}'!A1:M1`;
    const header = await sheets.spreadsheets.values.get({ spreadsheetId, range: headerRange });
    if (!header.data.values?.length) {
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: headerRange,
        valueInputOption: "RAW",
        requestBody: {
          majorDimension: "ROWS",
          values: [["Submitted at", "Lead ID", "Name", "Email", "Phone", "Company", "Website", "Location", "Service", "Budget", "Timeline", "Project details", "Source"]],
        },
      });
    }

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
          lead.phone,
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
