import React from 'react'
import { Header } from './Header'

interface AppShellProps {
  children: React.ReactNode
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-arcade-bg overflow-x-hidden">
      <Header />
      <main className="pt-20 px-4 pb-12 w-full max-w-7xl mx-auto animate-in fade-in duration-500">
        {children}
      </main>
    </div>
  )
}
