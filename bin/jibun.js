#!/usr/bin/env node

import { spawn } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const args = process.argv.slice(2)
const command = args[0]

if (command === 'start') {
  const desktopDir = path.join(__dirname, '..', 'desktop')
  const mainJsPath = path.join(desktopDir, 'main.js')
  
  // On Windows, spawn cmd.exe and pass electron.cmd as an argument
  // This avoids the EINVAL error with .cmd files
  const isWindows = process.platform === 'win32'
  
  const spawnOptions = {
    stdio: 'inherit',
    env: process.env,
    cwd: desktopDir
  }

  let child
  if (isWindows) {
    // Use cmd /c to run the .cmd file
    const electronCmd = path.join(desktopDir, 'node_modules', '.bin', 'electron.cmd')
    child = spawn('cmd', ['/c', electronCmd, mainJsPath], spawnOptions)
  } else {
    const electronBin = path.join(desktopDir, 'node_modules', '.bin', 'electron')
    child = spawn(electronBin, [mainJsPath], spawnOptions)
  }

  child.on('close', (code) => {
    process.exit(code)
  })
} else {
  console.log(`
🎯 Jibun — AI Study Companion

Usage:
  jibun start     Launch the floating desktop companion
  jibun --help    Show this help message

Environment Variables:
  GROQ_API_KEY    Required. Your Groq API key.
  SUPABASE_URL    Optional. For vector search features.
  SUPABASE_KEY    Optional. For vector search features.

Example:
  $env:GROQ_API_KEY="gsk_..."
  jibun start
  `)
}