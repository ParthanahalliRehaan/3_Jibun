'use client'

import { useState } from 'react'
import { Scan, Loader2 } from 'lucide-react'

export function ScanButton() {
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const handleScan = async () => {
    setScanning(true)
    setResult(null)
    
    try {
      // TODO: In production, get this from Electron's file picker (IPC)
      // For now, hardcoded — replace with actual project path
      const projectPath = 'C:/Users/rehaa/3_Jibun'

      const res = await fetch('http://localhost:8765/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectPath, sessionId: 0 })
      })

      if (!res.ok) {
        throw new Error(`Backend returned ${res.status}`)
      }

      const data = await res.json()
      setResult(`Found ${data.errorCount} errors. Notes written to ${data.notesPath}`)
    } catch (err) {
      setResult(`Scan failed: ${err instanceof Error ? err.message : 'Unknown error'}. Is the backend running on port 8765?`)
    } finally {
      setScanning(false)
    }
  }

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 p-4">
      <button
        onClick={handleScan}
        disabled={scanning}
        className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-2 rounded-lg font-medium transition-colors"
      >
        {scanning ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Scan className="w-4 h-4" />
        )}
        {scanning ? 'Scanning...' : 'Scan Project'}
      </button>
      
      {result && (
        <p className="mt-2 text-sm text-slate-400">{result}</p>
      )}
    </div>
  )
}