import React from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import BondyLogo from './BondyLogo.jsx'

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      {/* Fixed Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          {/* Logo */}
          <button onClick={() => navigate('/')} className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-[#2b27c1] rounded-lg flex items-center justify-center shadow-sm">
              <BondyLogo size={20} color="white" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[#040090] text-base leading-none">Caça-Leads</span>
              <span className="text-gray-400 text-sm font-light">|</span>
              <span className="text-gray-400 text-sm font-light">Bondy</span>
            </div>
          </button>

          {/* Nav */}
          <nav className="flex items-center gap-2">
            <button
              onClick={() => navigate('/')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                location.pathname === '/'
                  ? 'bg-[#2b27c1] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <span className="hidden sm:inline">Nova Busca</span>
            </button>

            <button
              onClick={() => navigate('/historico')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                location.pathname === '/historico'
                  ? 'bg-[#2b27c1] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/>
              </svg>
              <span className="hidden sm:inline">Histórico</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Page content */}
      <main className="pt-14">
        <Outlet />
      </main>
    </div>
  )
}
