'use client'

import { LogoutButton } from '@/components/auth/LogoutButton'

export function Header() {

  return (
    <header className="flex h-16 items-center justify-end border-b border-gray-200 bg-white px-8">
      <div className="flex items-center gap-3">
        <LogoutButton />
      </div>
    </header>
  )
}
