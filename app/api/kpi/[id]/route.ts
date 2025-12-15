import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const { status } = await request.json()

    if (!status || !["OK", "NO"].includes(status)) {
      return NextResponse.json({ success: false, message: "ស្ថានភាពមិនត្រឹមត្រូវ" }, { status: 400 })
    }

    const supabase = await createClient()

    const { data, error } = await supabase
      .from("kpi_data")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single()

    if (error) {
      throw new Error(error.message)
    }

    return NextResponse.json({
      success: true,
      message: "បានធ្វើបច្ចុប្បន្នភាពទិន្នន័យ",
      data,
    })
  } catch (error) {
    console.error("[v0] Error updating KPI:", error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "មិនអាចធ្វើបច្ចុប្បន្នភាព",
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    const supabase = await createClient()

    const { error } = await supabase.from("kpi_data").delete().eq("id", id)

    if (error) {
      throw new Error(error.message)
    }

    return NextResponse.json({
      success: true,
      message: "បានលុបទិន្នន័យ",
    })
  } catch (error) {
    console.error("[v0] Error deleting KPI:", error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "មិនអាចលុបទិន្នន័យ",
      },
      { status: 500 },
    )
  }
}
