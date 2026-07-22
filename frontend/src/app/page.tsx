import { ChatInterface } from '@/components/ChatInterface'
import { ScanButton } from '@/components/ScanButton'
import { StreakCard } from '@/components/StreakCard'

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white p-4">
      <div className="max-w-md mx-auto space-y-4">
        <h1 className="text-2xl font-bold text-center">🎯 Jibun</h1>
        <StreakCard />
        <ScanButton />
        <ChatInterface />
      </div>
    </main>
  )
}