'use client'

import { Briefcase, Building2, Folders, Home, List, Plus } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface MenuItem {
  id: string
  label: string
  icon: React.ReactNode
  href: string
  subItems?: { id: string; href: string; label: string; icon: React.ReactNode }[]
}

export function Sidebar() {
  const pathname = usePathname()

  const menuItems: MenuItem[] = [
    {
      id: 'builder-listings',
      label: 'Builders',
      icon: <Building2 className="h-5 w-5" />,
      href: '/builders',
      subItems: [
        {
          id: 'add-builder',
          label: 'Add Builder',
          icon: <Plus className="h-4 w-4" />,
          href: '/builders/add',
        },
        {
          id: 'builder-listings',
          label: 'Builder Listings',
          icon: <List className="h-4 w-4" />,
          href: '/builders',
        },
      ],
    },
    {
      id: 'broker-listings',
      label: 'Brokers',
      icon: <Briefcase className="h-5 w-5" />,
      href: '/brokers',
      subItems: [
        {
          id: 'add-broker',
          label: 'Add Broker',
          icon: <Plus className="h-4 w-4" />,
          href: '/brokers/add',
        },
        {
          id: 'broker-listings',
          label: 'Broker Listings',
          icon: <List className="h-4 w-4" />,
          href: '/brokers',
        },
      ],
    },

    {
      id: 'project-listings',
      label: 'Projects',
      icon: <Folders className="h-5 w-5" />,
      href: '/projects',
      subItems: [
        {
          id: 'add-project',
          label: 'Add Project',
          icon: <Plus className="h-4 w-4" />,
          href: '/projects/add',
        },
        {
          id: 'project-listings',
          label: 'Project Listings',
          icon: <List className="h-4 w-4" />,
          href: '/projects',
        },
      ],
    },

    {
      id: 'property-listings',
      label: 'Properties',
      icon: <Home className="h-5 w-5" />,
      href: '/properties',
      subItems: [
        {
          id: 'add-property',
          label: 'Add Property',
          icon: <Plus className="h-4 w-4" />,
          href: '/properties/add',
        },
        {
          id: 'property-listings',
          label: 'Property Listings',
          icon: <List className="h-4 w-4" />,
          href: '/properties',
        },
      ],
    },
  ]
  const isParentActive = (href: string) => {
    return pathname === href || pathname.startsWith(`${href}/`)
  }
  return (
    <aside className="w-64 border-r border-gray-200 bg-white">
      <div className="flex h-16 items-center border-b border-gray-200 px-6">
        <h1 className="text-blue-600">Admin Dashboard</h1>
      </div>
      <nav className="p-4">
        {menuItems.map((item) => (
          <div key={item.id}>
            <Link
              href={item.href}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 transition-colors ${isParentActive(item.href)
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
                }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
            {item.subItems && (
              <div className="ml-4 mt-1 space-y-1">
                {item.subItems.map((subItem) => (
                  <Link
                    key={subItem.id}
                    href={subItem.href}
                    className={`flex w-full items-center gap-3 rounded-lg px-4 py-2 transition-colors ${pathname === subItem.href
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-600 hover:bg-gray-50'
                      }`}
                  >
                    {subItem.icon}
                    <span>{subItem.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </aside>
  )
}
