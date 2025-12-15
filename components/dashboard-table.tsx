"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Trash2, Edit2, Save, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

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

export function DashboardTable({ initialData }: { initialData: KPIRecord[] }) {
  const [data, setData] = useState(initialData)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editStatus, setEditStatus] = useState<string>("")
  const [deleting, setDeleting] = useState<string | null>(null)
  const { toast } = useToast()

  const handleEdit = (record: KPIRecord) => {
    setEditingId(record.id)
    setEditStatus(record.status)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditStatus("")
  }

  const handleSaveEdit = async (id: string) => {
    try {
      const response = await fetch(`/api/kpi/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: editStatus }),
      })

      const result = await response.json()

      if (result.success) {
        setData((prev) => prev.map((item) => (item.id === id ? { ...item, status: editStatus } : item)))
        setEditingId(null)
        toast({
          title: "ជោគជ័យ",
          description: "បានធ្វើបច្ចុប្បន្នភាពទិន្នន័យ",
        })
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "កំហុស",
        description: error instanceof Error ? error.message : "មិនអាចធ្វើបច្ចុប្បន្នភាព",
      })
    }
  }

  const handleDelete = async (id: string, branch: string) => {
    if (!confirm(`តើអ្នកពិតជាចង់លុបទិន្នន័យរបស់ ${branch} មែនទេ?`)) {
      return
    }

    setDeleting(id)
    try {
      const response = await fetch(`/api/kpi/${id}`, {
        method: "DELETE",
      })

      const result = await response.json()

      if (result.success) {
        setData((prev) => prev.filter((item) => item.id !== id))
        toast({
          title: "ជោគជ័យ",
          description: "បានលុបទិន្នន័យ",
        })
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "កំហុស",
        description: error instanceof Error ? error.message : "មិនអាចលុបទិន្នន័យ",
      })
    } finally {
      setDeleting(null)
    }
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg">មិនទាន់មានទិន្នន័យ</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="font-bold">លេខ</TableHead>
            <TableHead className="font-bold">សាខា</TableHead>
            <TableHead className="font-bold">ថ្ងៃទី</TableHead>
            <TableHead className="text-center font-bold">សប្តាហ៍</TableHead>
            <TableHead className="text-center font-bold">ស្ថានភាព</TableHead>
            <TableHead className="font-bold">បានបញ្ចូលនៅ</TableHead>
            <TableHead className="text-center font-bold">សកម្មភាព</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((record, index) => (
            <TableRow key={record.id}>
              <TableCell>{index + 1}</TableCell>
              <TableCell className="font-medium">{record.branch}</TableCell>
              <TableCell>{new Date(record.date).toLocaleDateString("km-KH")}</TableCell>
              <TableCell className="text-center">
                W{record.week_number < 10 ? "0" : ""}
                {record.week_number}
              </TableCell>
              <TableCell className="text-center">
                {editingId === record.id ? (
                  <Select value={editStatus} onValueChange={setEditStatus}>
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OK">OK</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge
                    variant={record.status === "OK" ? "default" : "destructive"}
                    className={record.status === "OK" ? "bg-status-ok" : "bg-status-no"}
                  >
                    {record.status}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {new Date(record.created_at).toLocaleString("km-KH")}
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-center gap-2">
                  {editingId === record.id ? (
                    <>
                      <Button size="sm" variant="default" onClick={() => handleSaveEdit(record.id)}>
                        <Save className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                        <X className="w-4 h-4" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button size="sm" variant="outline" onClick={() => handleEdit(record)}>
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(record.id, record.branch)}
                        disabled={deleting === record.id}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
