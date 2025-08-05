'use client'

import Link from 'next/link'
import { Button } from '@fan-creator/ui'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'

export function Header() {
  const { user, isAuthenticated, logout } = useAuthStore()
  const { toggleSidebar } = useUIStore()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center px-4">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <span className="font-bold text-sm lg:text-base">
              粉丝创作者平台
            </span>
          </Link>
          <nav className="flex items-center space-x-4 lg:space-x-6 text-sm font-medium">
            <Link
              href="/projects"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              项目
            </Link>
            <Link
              href="/creators"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              创作者
            </Link>
            <Link
              href="/events"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              活动
            </Link>
          </nav>
        </div>
        <button
          className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:text-accent-foreground h-9 py-2 mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
          type="button"
          aria-haspopup="dialog"
          aria-expanded="false"
          aria-controls="radix-:R16u6la:"
          data-state="closed"
          onClick={toggleSidebar}
        >
          <svg
            strokeWidth="1.5"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
          >
            <path
              d="M3 5H11"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            ></path>
            <path
              d="M3 12H16"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            ></path>
            <path
              d="M3 19H21"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            ></path>
          </svg>
          <span className="sr-only">Toggle Menu</span>
        </button>
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            {/* Search component can be added here */}
          </div>
          <nav className="flex items-center space-x-1 md:space-x-2">
            {isAuthenticated ? (
              <>
                <span className="text-xs md:text-sm text-muted-foreground hidden sm:block">
                  欢迎, {user?.displayName}
                </span>
                <Button variant="outline" size="sm" onClick={logout}>
                  退出
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="text-xs md:text-sm" asChild>
                  <Link href="/login">登录</Link>
                </Button>
                <Button size="sm" className="text-xs md:text-sm" asChild>
                  <Link href="/register">注册</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}