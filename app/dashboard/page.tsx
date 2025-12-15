import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Home } from "lucide-react"
import { DashboardTable } from "@/components/dashboard-table"

const MONTH_NAMES = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"]

type KPIRecord = {
  id: string
  branch: string
  date: string
  week_number: number
  month: number
  year: number
  status: string
  created_at: string
  updated_at: string
}

async function getKPIData() {
  const supabase = await createClient()

  // Get current month/year
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()

  const { data, error } = await supabase
    .from("kpi_data")
    .select("*")
    .eq("month", currentMonth)
    .eq("year", currentYear)
    .order("branch", { ascending: true })
    .order("date", { ascending: true })

  if (error) {
    console.error("Error fetching KPI data:", error)
    return []
  }

  return data as KPIRecord[]
}

async function getBranchSummary() {
  const supabase = await createClient()

  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()

  const { data, error } = await supabase.from("kpi_data").select("*").eq("month", currentMonth).eq("year", currentYear)

  if (error) {
    console.error("Error fetching summary:", error)
    return []
  }

  // Group by branch
  const branchMap = new Map()

  data.forEach((record: KPIRecord) => {
    if (!branchMap.has(record.branch)) {
      branchMap.set(record.branch, {
        branch: record.branch,
        totalDays: 0,
        okCount: 0,
        noCount: 0,
        percentage: 0,
      })
    }

    const summary = branchMap.get(record.branch)
    summary.totalDays++
    if (record.status === "OK") summary.okCount++
    if (record.status === "NO") summary.noCount++
  })

  // Calculate percentages
  const summaries = Array.from(branchMap.values()).map((summary) => ({
    ...summary,
    percentage: summary.totalDays > 0 ? Math.round((summary.okCount / summary.totalDays) * 100) : 0,
  }))

  return summaries
}

export default async function DashboardPage() {
  const kpiData = await getKPIData()
  const branchSummaries = await getBranchSummary()

  const now = new Date()
  const currentMonth = MONTH_NAMES[now.getMonth()]
  const currentYear = now.getFullYear()

  return (
    <main className="min-h-screen bg-gradient-to-br from-primary via-accent to-secondary p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Card className="border-0 shadow-2xl">
          <div className="bg-gradient-to-r from-header-start to-header-end text-white p-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl lg:text-3xl font-bold">📊 KPI Dashboard - ទិដ្ឋភាពទិន្នន័យ</h1>
              <div className="flex gap-2">
                <Link href="/">
                  <button variant="secondary" size="sm" className="bg-white/20 hover:bg-white/30 text-white border-0">
                    <Home className="w-4 h-4 mr-2" />
                    បញ្ចូលទិន្នន័យ
                  </button>
                </Link>
              </div>
            </div>
            <p className="mt-2 text-white/90">
              ខែ: {currentMonth} {currentYear}
            </p>
          </div>
        </Card>

        {/* Branch Summary */}
        <Card className="border-0 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-t-lg">
            <CardTitle>សេចក្តីសង្ខេប - Branch Summary</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {branchSummaries.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-lg">មិនទាន់មានទិន្នន័យ</p>
                <p className="text-sm mt-2">សូមបញ្ចូលទិន្នន័យ KPI ជាមុនសិន</p>
                <Link href="/">
                  <button className="mt-4">បញ្ចូលទិន្នន័យ</button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-bold">លេខ</TableHead>
                      <TableHead className="font-bold">សាខា</TableHead>
                      <TableHead className="text-center font-bold">ចំនួនថ្ងៃសរុប</TableHead>
                      <TableHead className="text-center font-bold">OK</TableHead>
                      <TableHead className="text-center font-bold">NO</TableHead>
                      <TableHead className="text-center font-bold">ភាគរយជោគជ័យ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {branchSummaries.map((summary, index) => (
                      <TableRow key={summary.branch}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium">{summary.branch}</TableCell>
                        <TableCell className="text-center">{summary.totalDays}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="default" className="bg-status-ok">
                            {summary.okCount}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="destructive" className="bg-status-no">
                            {summary.noCount}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant={
                              summary.percentage >= 80
                                ? "default"
                                : summary.percentage >= 50
                                  ? "secondary"
                                  : "destructive"
                            }
                            className={
                              summary.percentage >= 80
                                ? "bg-status-ok"
                                : summary.percentage >= 50
                                  ? "bg-yellow-500"
                                  : "bg-status-no"
                            }
                          >
                            {summary.percentage}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Detailed Records */}
        <Card className="border-0 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-t-lg">
            <CardTitle>ទិន្នន័យលម្អិត - Detailed Records</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <DashboardTable initialData={kpiData} />
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
