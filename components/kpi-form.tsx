"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { Building2, Calendar, CheckCircle2, XCircle, Save, Trash2 } from "lucide-react"

const BRANCHES = [
  "បន្ទាយមានជ័យ (BAN)",
  "បាត់ដំបង (BAT)",
  "កំពង់ចាម (CHA)",
  "កំពង់ឆ្នាំង (CHH)",
  "កំពង់ពោចម (KAM)",
  "កណ្តាល (KAN)",
  "កណ្តាល ទី Z1 (KANZ1)",
  "កោះកុង (KOH)",
  "ក្រចេះ (KRA)",
  "មណ្ឌលគិរី (MON)",
  "ឧត្តរមានជ័យ (ODD)",
  "ព្រះសីហនុ (PRE)",
  "ភ្នំពេញទីZ0 (PNPZ0)",
  "ភ្នំពេញទីZ1 (PNPZ1)",
  "ភ្នំពេញទីZ2 (PNPZ2)",
  "ព្រះវិហារ (PRH)",
  "ពោធិ៍សាត់ (PUR)",
  "រតនគិរី (ROT)",
  "សៀមរាប (SIE)",
  "សីហនុ (SIH)",
  "កំពង់ស្ពឺ (SPE)",
  "ស្ទឹងត្រែង (STU)",
  "ស្វាយរៀង (SVA)",
  "តាកែវ (TAK)",
  "កំពង់ធំ (THO)",
]

const MONTH_NAMES = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"]

const DAY_NAMES = ["អាទិត្យ", "ច័ន្ទ", "អង្គារ", "ពុធ", "ព្រហ", "សុក្រ", "សៅរ៍"]
const DAY_NAMES_FULL = ["អាទិត្យ", "ច័ន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"]

type CalendarDay = {
  date: Date
  day: number
  dayOfWeek: number
  dateString: string
  isSunday: boolean
  isCurrentMonth: boolean
  weekNumber: number
}

export default function KPIForm() {
  const { toast } = useToast()
  const [selectedBranch, setSelectedBranch] = useState("")
  const [selectedWeek, setSelectedWeek] = useState(0)
  const [selectedStatus, setSelectedStatus] = useState<"OK" | "NO" | "">("")
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set())
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth())
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
  const [totalWeeks, setTotalWeeks] = useState(0)
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    generateCalendar()
  }, [currentMonth, currentYear, selectedWeek])

  const generateCalendar = () => {
    const firstDay = new Date(currentYear, currentMonth, 1)
    const lastDay = new Date(currentYear, currentMonth + 1, 0)
    const totalDays = lastDay.getDate()
    const startingDay = firstDay.getDay()

    // Calculate total weeks
    const weeks = Math.ceil(totalDays / 7)
    setTotalWeeks(weeks)

    const days: CalendarDay[] = []

    // Empty cells before month starts
    for (let i = 0; i < startingDay; i++) {
      days.push({
        date: new Date(currentYear, currentMonth, 1 - (startingDay - i)),
        day: 0,
        dayOfWeek: i,
        dateString: "",
        isSunday: false,
        isCurrentMonth: false,
        weekNumber: 0,
      })
    }

    // Days of the month
    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(currentYear, currentMonth, day)
      const dayOfWeek = date.getDay()
      const weekNumber = Math.ceil(day / 7)

      days.push({
        date,
        day,
        dayOfWeek,
        dateString: formatDate(date),
        isSunday: dayOfWeek === 0,
        isCurrentMonth: true,
        weekNumber,
      })
    }

    setCalendarDays(days)
  }

  const formatDate = (date: Date): string => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
  }

  const handleBranchChange = (branch: string) => {
    setSelectedBranch(branch)
    toast({
      title: "បានជ្រើសសាខា",
      description: branch,
    })
  }

  const handleWeekSelect = (week: number) => {
    setSelectedWeek(week)
    setSelectedDates(new Set())
    toast({
      title: "បានជ្រើសសប្តាហ៍",
      description: `WEEK ${week < 10 ? "0" : ""}${week}`,
    })
  }

  const handleStatusSelect = (status: "OK" | "NO") => {
    setSelectedStatus(status)
    toast({
      title: "បានជ្រើសស្ថានភាព",
      description: status,
    })
  }

  const handleDateToggle = (dateString: string, isSunday: boolean) => {
    if (isSunday) {
      toast({
        title: "មិនអាចជ្រើសថ្ងៃអាទិត្យ",
        variant: "destructive",
      })
      return
    }

    if (!selectedStatus) {
      toast({
        title: "សូមជ្រើសរើសស្ថានភាពមុន!",
        variant: "destructive",
      })
      return
    }

    const newDates = new Set(selectedDates)
    if (newDates.has(dateString)) {
      newDates.delete(dateString)
    } else {
      newDates.add(dateString)
    }
    setSelectedDates(newDates)
  }

  const handleClearSelection = () => {
    if (selectedDates.size > 0 || selectedBranch || selectedWeek || selectedStatus) {
      setSelectedBranch("")
      setSelectedWeek(0)
      setSelectedStatus("")
      setSelectedDates(new Set())
      toast({
        title: "បានលុបការជ្រើសរើសទាំងអស់",
      })
    }
  }

  const changeMonth = (delta: number) => {
    let newMonth = currentMonth + delta
    let newYear = currentYear

    if (newMonth < 0) {
      newMonth = 11
      newYear--
    } else if (newMonth > 11) {
      newMonth = 0
      newYear++
    }

    setCurrentMonth(newMonth)
    setCurrentYear(newYear)
    setSelectedWeek(0)
    setSelectedDates(new Set())

    toast({
      title: "បានប្តូរទៅខែ",
      description: `${MONTH_NAMES[newMonth]} ${newYear}`,
    })
  }

  const handleSaveData = async () => {
    if (!selectedBranch || !selectedWeek || !selectedStatus || selectedDates.size === 0) {
      toast({
        title: "សូមបំពេញព័ត៌មានទាំងអស់ជាមុន!",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch("/api/save-kpi", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          branch: selectedBranch,
          week: selectedWeek,
          status: selectedStatus,
          dates: Array.from(selectedDates).sort(),
          month: currentMonth + 1,
          year: currentYear,
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "ជោគជ័យ!",
          description: result.message,
        })

        // Clear form after success
        setTimeout(() => {
          handleClearSelection()
        }, 2000)
      } else {
        toast({
          title: "កំហុស",
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "កំហុសប្រព័ន្ធ",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const isDayInSelectedWeek = (day: number): boolean => {
    if (selectedWeek === 0) return false
    const weekStart = (selectedWeek - 1) * 7 + 1
    const weekEnd = Math.min(selectedWeek * 7, new Date(currentYear, currentMonth + 1, 0).getDate())
    return day >= weekStart && day <= weekEnd
  }

  const canSave = selectedBranch && selectedWeek && selectedStatus && selectedDates.size > 0

  return (
    <div className="container mx-auto p-4 lg:p-8">
      <Card className="max-w-7xl mx-auto shadow-2xl border-0 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-header-start to-header-end text-white p-6">
          <h1 className="text-2xl lg:text-3xl font-bold text-center text-balance">
            📊 KPI DAILY FORM - ទម្រង់បញ្ចូលទិន្នន័យប្រចាំថ្ងៃ
          </h1>
        </div>

        <CardContent className="p-0">
          <div className="flex flex-col lg:flex-row">
            {/* Left Panel */}
            <div className="w-full lg:w-80 bg-panel p-6 border-b lg:border-b-0 lg:border-r border-border">
              {/* Branch Selection */}
              <div className="mb-6">
                <label className="flex items-center gap-2 text-sm font-bold text-label mb-2">
                  <Building2 className="w-4 h-4" />🏢 សាខា
                </label>
                <Select value={selectedBranch} onValueChange={handleBranchChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="-- ជ្រើសរើសសាខា --" />
                  </SelectTrigger>
                  <SelectContent>
                    {BRANCHES.map((branch) => (
                      <SelectItem key={branch} value={branch}>
                        {branch}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Week Selection */}
              <div className="mb-6">
                <label className="flex items-center gap-2 text-sm font-bold text-label mb-2">
                  <Calendar className="w-4 h-4" />📅 សប្តាហ៍
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {Array.from({ length: totalWeeks }, (_, i) => i + 1).map((week) => (
                    <Button
                      key={week}
                      variant={selectedWeek === week ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleWeekSelect(week)}
                      className="text-xs"
                    >
                      W{week < 10 ? "0" : ""}
                      {week}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Status Selection */}
              <div className="mb-6">
                <label className="text-sm font-bold text-label mb-2 block">📊 ស្ថានភាព KPI</label>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant={selectedStatus === "OK" ? "default" : "outline"}
                    size="lg"
                    onClick={() => handleStatusSelect("OK")}
                    className={`${
                      selectedStatus === "OK"
                        ? "bg-status-ok hover:bg-status-ok/90 text-white border-status-ok"
                        : "border-status-ok text-status-ok hover:bg-status-ok/10"
                    }`}
                  >
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    OK
                  </Button>
                  <Button
                    variant={selectedStatus === "NO" ? "default" : "outline"}
                    size="lg"
                    onClick={() => handleStatusSelect("NO")}
                    className={`${
                      selectedStatus === "NO"
                        ? "bg-status-no hover:bg-status-no/90 text-white border-status-no"
                        : "border-status-no text-status-no hover:bg-status-no/10"
                    }`}
                  >
                    <XCircle className="w-5 h-5 mr-2" />
                    NO
                  </Button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 mb-6">
                <Button
                  size="lg"
                  className="w-full bg-gradient-to-r from-header-start to-header-end hover:opacity-90"
                  onClick={handleSaveData}
                  disabled={!canSave || isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin">⏳</span>
                      កំពុងរក្សាទុក...
                    </span>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />💾 រក្សាទុកទិន្នន័យ
                    </>
                  )}
                </Button>
                <Button variant="destructive" size="lg" className="w-full" onClick={handleClearSelection}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  🗑️ លុបការជ្រើសរើស
                </Button>
              </div>

              {/* Info Panel */}
              <Card className="bg-info-panel border border-border shadow-sm">
                <CardContent className="p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-label">🏢 សាខា:</span>
                    <span className="text-info-value">{selectedBranch || "មិនទាន់ជ្រើស"}</span>
                  </div>
                  <div className="flex justify-between text-sm border-t border-border pt-2">
                    <span className="font-bold text-label">📅 សប្តាហ៍:</span>
                    <span className="text-info-value">
                      {selectedWeek ? `WEEK ${selectedWeek < 10 ? "0" : ""}${selectedWeek}` : "មិនទាន់ជ្រើស"}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm border-t border-border pt-2">
                    <span className="font-bold text-label">📆 ថ្ងៃដែលជ្រើស:</span>
                    <span className="text-info-value">{selectedDates.size} ថ្ងៃ</span>
                  </div>
                  <div className="flex justify-between text-sm border-t border-border pt-2">
                    <span className="font-bold text-label">📊 ស្ថានភាព:</span>
                    <span className="text-info-value">{selectedStatus || "មិនទាន់ជ្រើស"}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Instructions */}
              <Card className="mt-4 bg-instructions border-instructions-border">
                <CardContent className="p-4">
                  <p className="font-bold text-sm mb-2 text-instructions-text">ការណែនាំ:</p>
                  <ol className="text-xs space-y-1 list-decimal list-inside text-instructions-text">
                    <li>ជ្រើសរើសសាខាពីបញ្ជី</li>
                    <li>ជ្រើសរើសសប្តាហ៍ដែលចង់ធ្វើបច្ចុប្បន្នភាព</li>
                    <li>ជ្រើសរើសស្ថានភាព (OK ឬ NO)</li>
                    <li>ចុចលើថ្ងៃទាំងអស់ដែលចង់ផ្លាស់ប្តូរស្ថានភាព</li>
                    <li>ចុចប៊ូតុង "រក្សាទុកទិន្នន័យ"</li>
                  </ol>
                </CardContent>
              </Card>
            </div>

            {/* Right Panel - Calendar */}
            <div className="flex-1 p-6">
              {/* Calendar Header */}
              <div className="flex items-center justify-between mb-6 bg-gradient-to-r from-header-start to-header-end text-white p-4 rounded-lg">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => changeMonth(-1)}
                  className="bg-white/20 hover:bg-white/30 text-white border-0"
                >
                  ◀ ខែមុន
                </Button>
                <h2 className="text-xl font-bold">
                  {MONTH_NAMES[currentMonth]} {currentYear}
                </h2>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => changeMonth(1)}
                  className="bg-white/20 hover:bg-white/30 text-white border-0"
                >
                  ខែក្រោយ ▶
                </Button>
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {DAY_NAMES_FULL.map((day, index) => (
                  <div
                    key={day}
                    className={`text-center text-xs lg:text-sm font-bold py-3 rounded ${
                      index === 0 ? "bg-sunday text-sunday-text" : "bg-weekday text-foreground"
                    }`}
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((dayInfo, index) => {
                  if (!dayInfo.isCurrentMonth) {
                    return <div key={index} className="aspect-square" />
                  }

                  const isSelected = selectedDates.has(dayInfo.dateString)
                  const isInWeek = isDayInSelectedWeek(dayInfo.day)
                  const isDisabled = selectedWeek > 0 && !isInWeek

                  return (
                    <button
                      key={index}
                      onClick={() => handleDateToggle(dayInfo.dateString, dayInfo.isSunday)}
                      disabled={dayInfo.isSunday || isDisabled}
                      className={`
                        aspect-square border-2 rounded-lg flex flex-col items-center justify-center
                        transition-all duration-200 hover:scale-105
                        ${
                          dayInfo.isSunday
                            ? "bg-sunday border-sunday-border cursor-not-allowed opacity-70"
                            : isDisabled
                              ? "bg-muted border-border cursor-not-allowed opacity-30"
                              : isSelected
                                ? selectedStatus === "OK"
                                  ? "bg-status-ok/20 border-status-ok"
                                  : "bg-status-no/20 border-status-no"
                                : "bg-card border-border hover:border-primary cursor-pointer"
                        }
                      `}
                    >
                      <span className="text-base lg:text-lg font-bold">{dayInfo.day}</span>
                      <span className="text-[10px] text-muted-foreground">{DAY_NAMES[dayInfo.dayOfWeek]}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Toaster />
    </div>
  )
}
