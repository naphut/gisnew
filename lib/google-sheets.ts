// Google Sheets API helper functions

const GOOGLE_SHEETS_API = "https://sheets.googleapis.com/v4/spreadsheets"

type SheetRange = {
  spreadsheetId: string
  range: string
}

type SheetUpdate = SheetRange & {
  values: any[][]
}

export class GoogleSheetsClient {
  private apiKey: string
  private spreadsheetId: string

  constructor(apiKey: string, spreadsheetId: string) {
    this.apiKey = apiKey
    this.spreadsheetId = spreadsheetId
  }

  // Read data from sheet
  async readRange(range: string): Promise<any[][]> {
    const url = `${GOOGLE_SHEETS_API}/${this.spreadsheetId}/values/${range}?key=${this.apiKey}`

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error(`Google Sheets API error: ${response.statusText}`)
    }

    const data = await response.json()
    return data.values || []
  }

  // Update data in sheet
  async updateRange(range: string, values: any[][]): Promise<boolean> {
    const url = `${GOOGLE_SHEETS_API}/${this.spreadsheetId}/values/${range}?valueInputOption=USER_ENTERED&key=${this.apiKey}`

    const response = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        values: values,
      }),
    })

    if (!response.ok) {
      throw new Error(`Google Sheets API error: ${response.statusText}`)
    }

    return true
  }

  // Batch update multiple ranges
  async batchUpdate(updates: Array<{ range: string; values: any[][] }>): Promise<boolean> {
    const url = `${GOOGLE_SHEETS_API}/${this.spreadsheetId}/values:batchUpdate?key=${this.apiKey}`

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        valueInputOption: "USER_ENTERED",
        data: updates.map((update) => ({
          range: update.range,
          values: update.values,
        })),
      }),
    })

    if (!response.ok) {
      throw new Error(`Google Sheets API error: ${response.statusText}`)
    }

    return true
  }

  // Find row by branch name
  async findBranchRow(sheetName: string, branchName: string): Promise<number | null> {
    const data = await this.readRange(`${sheetName}!A:B`)

    for (let i = 1; i < data.length; i++) {
      // Skip header row
      const branch = String(data[i][1] || "").trim()
      if (branch === branchName) {
        return i + 1 // Return 1-based row number
      }
    }

    return null
  }

  // Get column letter from number (1 = A, 2 = B, etc.)
  getColumnLetter(columnNumber: number): string {
    let letter = ""
    while (columnNumber > 0) {
      const remainder = (columnNumber - 1) % 26
      letter = String.fromCharCode(65 + remainder) + letter
      columnNumber = Math.floor((columnNumber - 1) / 26)
    }
    return letter
  }
}

export function createSheetsClient(): GoogleSheetsClient {
  const apiKey = process.env.GOOGLE_API_KEY
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID

  if (!apiKey || !spreadsheetId) {
    throw new Error("Google Sheets credentials not configured")
  }

  return new GoogleSheetsClient(apiKey, spreadsheetId)
}
