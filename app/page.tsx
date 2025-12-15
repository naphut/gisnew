import KPIForm from "@/components/kpi-form"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { BarChart3 } from "lucide-react"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-primary via-accent to-secondary">
      <div className="fixed top-4 right-4 z-50">
        <Link href="/dashboard">
          <Button className="bg-white/90 hover:bg-white text-primary shadow-lg">
            <BarChart3 className="w-4 h-4 mr-2" />
            មើលទិន្នន័យ Dashboard
          </Button>
        </Link>
      </div>
      <KPIForm />
    </main>
  )
}
