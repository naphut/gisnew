import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

type KPIData = {
  branch: string
  week: number
  status: "OK" | "NO"
  dates: string[]
  month: number
  year: number
}

export async function POST(request: NextRequest) {
  try {
    const data: KPIData = await request.json()

    console.log("[v0] Received KPI data:", data)

    // Validate required fields
    if (!data.branch || !data.week || !data.status || !data.dates.length) {
      return NextResponse.json({ success: false, message: "សូមបំពេញព័ត៌មានទាំងអស់!" }, { status: 400 })
    }

    const supabase = await createClient()

    // Insert each date as a separate row
    const records = data.dates.map((date) => ({
      branch: data.branch,
      date: date,
      week_number: data.week,
      month: data.month,
      year: data.year,
      status: data.status,
    }))

    console.log("[v0] Inserting records into Supabase:", records.length)

    // Use upsert to handle duplicate entries (same branch + date)
    const { data: insertedData, error } = await supabase
      .from("kpi_data")
      .upsert(records, { onConflict: "branch,date" })
      .select()

    if (error) {
      console.error("[v0] Supabase error:", error)
      throw new Error(error.message)
    }

    console.log("[v0] Save complete. Records saved:", records.length)

    return NextResponse.json({
      success: true,
      message: `✅ បានធ្វើបច្ចុប្បន្នភាព ${records.length} ថ្ងៃ`,
      updated: records.length,
      failed: 0,
    })
  } catch (error) {
    console.error("[v0] Error saving KPI data:", error)
    return NextResponse.json(
      {
        success: false,
        message: "កំហុសប្រព័ន្ធ: " + (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 },
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const branch = searchParams.get("branch")
    const month = searchParams.get("month")
    const year = searchParams.get("year")
    const action = searchParams.get("action")

    const supabase = await createClient()

    // If requesting all branches summary
    if (action === "all") {
      const { data, error } = await supabase
        .from("kpi_data")
        .select("*")
        .order("branch", { ascending: true })
        .order("date", { ascending: true })

      if (error) throw new Error(error.message)

      return NextResponse.json({ success: true, data })
    }

    // If requesting specific branch data
    let query = supabase.from("kpi_data").select("*")

    if (branch) {
      query = query.eq("branch", branch)
    }

    if (month) {
      query = query.eq("month", Number.parseInt(month))
    }

    if (year) {
      query = query.eq("year", Number.parseInt(year))
    }

    query = query.order("date", { ascending: true })

    const { data, error } = await query

    if (error) {
      throw new Error(error.message)
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("[v0] Error fetching KPI data:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch data: " + (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 },
    )
  }
}
