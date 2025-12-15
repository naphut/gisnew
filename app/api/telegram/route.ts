import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const MONTH_NAMES = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const branch = searchParams.get("branch")
    const action = searchParams.get("action") || searchParams.get("a")

    const supabase = await createClient()

    const now = new Date()
    const currentMonth = now.getMonth() + 1
    const currentYear = now.getFullYear()

    // Handle "all branches" request
    if (action === "all" || branch?.toUpperCase() === "ALL") {
      const { data, error } = await supabase
        .from("kpi_data")
        .select("*")
        .eq("month", currentMonth)
        .eq("year", currentYear)

      if (error) throw new Error(error.message)

      // Group by branch for summary
      const branchMap = new Map()

      data.forEach((record: any) => {
        if (!branchMap.has(record.branch)) {
          branchMap.set(record.branch, {
            branch: record.branch,
            totalDays: 0,
            okCount: 0,
            noCount: 0,
          })
        }

        const summary = branchMap.get(record.branch)
        summary.totalDays++
        if (record.status === "OK") summary.okCount++
        if (record.status === "NO") summary.noCount++
      })

      const summaries = Array.from(branchMap.values()).map((summary) => ({
        ...summary,
        percentage: summary.totalDays > 0 ? Math.round((summary.okCount / summary.totalDays) * 100) : 0,
      }))

      // Format response for Telegram
      let message = `📊 KPI MONTHLY REPORT - ALL BRANCHES\n`
      message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`
      message += `🕘 Time: ${now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" })} (GMT+7)\n`
      message += `📅 Date: ${now.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })}\n`
      message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`
      message += `No. | Branch | Total | OK | %\n`
      message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`

      summaries.forEach((summary, index) => {
        const statusEmoji = summary.percentage >= 80 ? "✅" : summary.percentage >= 50 ? "⚠️" : "❌"
        message += `${(index + 1).toString().padStart(2)}. | ${summary.branch.padEnd(6)} | ${summary.totalDays.toString().padStart(3)} | ${summary.okCount.toString().padStart(2)} | ${summary.percentage}% ${statusEmoji}\n`
      })

      message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`

      const totalOk = summaries.reduce((sum, s) => sum + s.okCount, 0)
      const totalDays = summaries.reduce((sum, s) => sum + s.totalDays, 0)
      const overallPercentage = totalDays > 0 ? Math.round((totalOk / totalDays) * 100) : 0

      message += `\n📈 OVERALL SUMMARY\n`
      message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`
      message += `Total Branches: ${summaries.length}\n`
      message += `📦 Total Days: ${totalDays}\n`
      message += `✅ Total OK: ${totalOk}\n`
      message += `📈 Overall Progress: ${overallPercentage}%\n`
      message += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`

      return NextResponse.json({
        success: true,
        message,
        data: summaries,
      })
    }

    // Handle specific branch request
    if (branch) {
      const { data, error } = await supabase
        .from("kpi_data")
        .select("*")
        .ilike("branch", `%${branch}%`)
        .eq("month", currentMonth)
        .eq("year", currentYear)
        .order("date", { ascending: true })

      if (error) throw new Error(error.message)

      if (data.length === 0) {
        return NextResponse.json({
          success: false,
          message: `❌ No data found for branch "${branch}"`,
        })
      }

      // Group by week
      const weekMap = new Map()
      data.forEach((record: any) => {
        const week = record.week_number
        if (!weekMap.has(week)) {
          weekMap.set(week, { ok: 0, no: 0 })
        }
        if (record.status === "OK") weekMap.get(week).ok++
        if (record.status === "NO") weekMap.get(week).no++
      })

      const totalOk = data.filter((r: any) => r.status === "OK").length
      const totalNo = data.filter((r: any) => r.status === "NO").length
      const total = data.length
      const percentage = total > 0 ? Math.round((totalOk / total) * 100) : 0

      // Format response for Telegram
      let message = `📊 KPI MONTHLY REPORT\n`
      message += `BRANCH: ${data[0].branch}\n`
      message += `━━━━━━━━━━━━━━━━━━━━\n`
      message += `🕘 Time: ${now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" })} (GMT+7)\n`
      message += `📅 Date: ${now.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })}\n`
      message += `━━━━━━━━━━━━━━━━━━━━\n`
      message += `🗓 WEEKLY PERFORMANCE\n`
      message += `━━━━━━━━━━━━━━━━━━━━\n`

      for (let week = 1; week <= 5; week++) {
        const weekData = weekMap.get(week) || { ok: 0, no: 0 }
        const count = weekData.ok + weekData.no
        message += `W${week}: | ${count > 0 ? count : "--"} ${count > 0 ? "✅" : ""}\n`
      }

      message += `━━━━━━━━━━━━━━━━━━━━\n`
      message += `📦 Total Days: ${total} ✅\n`
      message += `✅ OK: ${totalOk}\n`
      message += `❌ NO: ${totalNo}\n`
      message += `📈 Progress: ${percentage}% ✅\n`
      message += `━━━━━━━━━━━━━━━━━━━━\n`

      return NextResponse.json({
        success: true,
        message,
        data: data,
      })
    }

    return NextResponse.json(
      {
        success: false,
        message: "Please provide branch parameter (?branch=BAN) or action=all",
      },
      { status: 400 },
    )
  } catch (error) {
    console.error("[v0] Telegram API error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error: " + (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 },
    )
  }
}
