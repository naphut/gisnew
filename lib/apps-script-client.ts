// Client for interacting with your existing Google Apps Script deployment

export class AppsScriptClient {
  private scriptUrl: string

  constructor(scriptUrl: string) {
    this.scriptUrl = scriptUrl
  }

  async saveKpiData(data: {
    branch: string
    week: number
    status: "OK" | "NO"
    dates: string[]
  }): Promise<{ success: boolean; message: string; updated?: number; failed?: number }> {
    try {
      console.log("[v0] Calling Apps Script URL:", this.scriptUrl)
      console.log("[v0] Payload:", JSON.stringify({ action: "saveKpiData", data }, null, 2))

      const response = await fetch(this.scriptUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "saveKpiData",
          data: data,
        }),
        redirect: "follow",
      })

      console.log("[v0] Response status:", response.status)
      console.log("[v0] Response headers:", Object.fromEntries(response.headers.entries()))

      const contentType = response.headers.get("content-type")

      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text()
        console.error("[v0] Expected JSON but got:", contentType)
        console.error("[v0] Response body (first 500 chars):", text.substring(0, 500))

        throw new Error(
          `Apps Script returned non-JSON response. ` +
            `This usually means the script is not deployed as a Web App with 'Anyone' access. ` +
            `Content-Type: ${contentType}`,
        )
      }

      if (!response.ok) {
        throw new Error(`Apps Script error: ${response.statusText}`)
      }

      const result = await response.json()
      console.log("[v0] Apps Script result:", result)

      return result
    } catch (error) {
      console.error("[v0] Apps Script save error:", error)
      throw error
    }
  }

  // Get branch data through Apps Script
  async getBranchData(branchCode: string): Promise<any> {
    try {
      const response = await fetch(`${this.scriptUrl}?action=getBranch&branch=${encodeURIComponent(branchCode)}`, {
        method: "GET",
        redirect: "follow",
      })

      if (!response.ok) {
        throw new Error(`Apps Script error: ${response.statusText}`)
      }

      const result = await response.json()
      return result
    } catch (error) {
      console.error("[v0] Apps Script fetch error:", error)
      throw error
    }
  }

  // Get all branches data through Apps Script
  async getAllBranches(): Promise<any> {
    try {
      const response = await fetch(`${this.scriptUrl}?action=getAllBranches`, {
        method: "GET",
        redirect: "follow",
      })

      if (!response.ok) {
        throw new Error(`Apps Script error: ${response.statusText}`)
      }

      const result = await response.json()
      return result
    } catch (error) {
      console.error("[v0] Apps Script fetch error:", error)
      throw error
    }
  }
}

export function createAppsScriptClient(): AppsScriptClient {
  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL

  if (!scriptUrl) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL not configured")
  }

  return new AppsScriptClient(scriptUrl)
}
