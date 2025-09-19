
import { useEffect, useState, useRef } from 'react'
import { 
  PieChart, 
  BarChart, 
  Activity, 
  Users, 
  Clock, 
  MousePointer, 
  Bell, 
  Search, 
  Settings, 
  MoreHorizontal,
  ChevronDown,
  Zap,
  Shield,
  FileText,
  Database
} from 'lucide-react'
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts'
import AnalyticsPanel from './AnalyticsPanel'
import UsersPanel from './UsersPanel'
import ReportsPanel from './ReportsPanel'
import SettingsPanel from './SettingsPanel'

const NebulaDashboard = () => {
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')
  const analyticsSectionRef = useRef<HTMLDivElement | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const [hasAutoScrolled, setHasAutoScrolled] = useState(false)
  const dashboardScrollTopRef = useRef(0)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const mobileMenuRef = useRef<HTMLDivElement | null>(null)

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'analytics', label: 'Analytics', icon: BarChart },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings }
  ]
  const [chartData, setChartData] = useState([
    { name: 'Mon', value: 20, secondValue: 10 },
    { name: 'Tue', value: 30, secondValue: 20 },
    { name: 'Wed', value: 25, secondValue: 15 },
    { name: 'Thu', value: 20, secondValue: 10 },
    { name: 'Fri', value: 30, secondValue: 20 },
    { name: 'Sat', value: 50, secondValue: 35 },
    { name: 'Sun', value: 75, secondValue: 60 }
  ])
  
  // Simulate data loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 1000)
    
    return () => clearTimeout(timer)
  }, [])
  
  // Removed cycling loading animation
  
  // Animate chart data every 3 seconds (only on Dashboard)
  useEffect(() => {
    if (loading || activeTab !== 'dashboard') return

    const interval = setInterval(() => {
      setChartData(prev => 
        prev.map(point => ({
          ...point,
          value: Math.max(15, Math.min(90, point.value + Math.floor(Math.random() * 20) - 10)),
          secondValue: Math.max(5, Math.min(80, point.secondValue + Math.floor(Math.random() * 15) - 7))
        }))
      )
    }, 3000)
    
    return () => clearInterval(interval)
  }, [loading, activeTab])
  
  // Auto-scroll to Analytics Overview when dashboard becomes visible (only inside container)
  useEffect(() => {
    if (loading || activeTab !== 'dashboard') return
    requestAnimationFrame(() => {
      const container = scrollContainerRef.current
      const target = analyticsSectionRef.current
      if (!container) return
      if (!hasAutoScrolled && target) {
        const containerRect = container.getBoundingClientRect()
        const targetRect = target.getBoundingClientRect()
        const offsetTop = targetRect.top - containerRect.top + container.scrollTop - 8
        container.scrollTo({ top: offsetTop, behavior: 'smooth' })
        setHasAutoScrolled(true)
        return
      }
      if (hasAutoScrolled && dashboardScrollTopRef.current > 0) {
        container.scrollTo({ top: dashboardScrollTopRef.current, behavior: 'auto' })
      }
    })
  }, [loading, activeTab, hasAutoScrolled])

  // Save dashboard scroll position while viewing it (throttled, no re-renders)
  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container || activeTab !== 'dashboard') return
    let ticking = false
    const handleScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        dashboardScrollTopRef.current = container.scrollTop
        ticking = false
      })
    }
    container.addEventListener('scroll', handleScroll, { passive: true })
    return () => container.removeEventListener('scroll', handleScroll)
  }, [activeTab])

  // Ensure non-dashboard tabs start at top (do not reuse dashboard scroll)
  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return
    if (activeTab !== 'dashboard') {
      container.scrollTo({ top: 0, behavior: 'auto' })
    }
    // Close mobile menu when tab changes
    setIsMobileMenuOpen(false)
  }, [activeTab])

  // Close mobile menu on outside click / ESC
  useEffect(() => {
    if (!isMobileMenuOpen) return
    const handleClick = (e: MouseEvent) => {
      if (!mobileMenuRef.current) return
      if (!mobileMenuRef.current.contains(e.target as Node)) {
        setIsMobileMenuOpen(false)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [isMobileMenuOpen])
  
  // Tiny viewport flags
  const [isTiny, setIsTiny] = useState(false) // <=380px
  const [isNarrow, setIsNarrow] = useState(false) // <=330px
  useEffect(() => {
    const updateFlags = () => {
      const w = window.innerWidth
      setIsTiny(w <= 380)
      setIsNarrow(w <= 330)
    }
    updateFlags()
    window.addEventListener('resize', updateFlags)
    return () => window.removeEventListener('resize', updateFlags)
  }, [])

  return (
    <div className="h-full flex flex-col bg-[#0f1520] text-gray-100 relative overflow-hidden">
      {/* Background elements for futuristic feel */}
      <div className="absolute inset-0 overflow-hidden opacity-30 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#1a2654_0%,_transparent_60%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_#1a3651_0%,_transparent_60%)]"></div>
        <div className="absolute w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgTCAwIDQwIiBmaWxsPSJub25lIiBzdHJva2U9IiMyMDMwNTAiIHN0cm9rZS13aWR0aD0iMC41Ii8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIiAvPjwvc3ZnPg==')] opacity-10"></div>
      </div>
      
      {loading ? (
        <div className="h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#141b30] to-[#0c1526] z-10">
          <div className="w-20 h-20 mb-6 relative">
            <div className="absolute inset-0 rounded-full border-4 border-cyan-900/30"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-cyan-400 border-r-cyan-400/50 animate-spin"></div>
            <div className="absolute inset-0 scale-[0.85] rounded-full border-4 border-l-blue-500 border-b-blue-500/50 animate-spin" style={{animationDuration: '3s'}}></div>
            <div className="absolute inset-0 scale-75 rounded-full bg-gradient-to-tr from-cyan-600/20 to-blue-600/20 blur-sm animate-pulse" style={{animationDuration: '2s'}}></div>
          </div>
          <div className="text-white font-bold text-2xl tracking-wide">NEBULA</div>
          <div className="text-cyan-400/80 text-sm mt-1 animate-pulse">Initializing dashboard...</div>
        </div>
      ) : (
        <>
          {/* Dashboard Header */}
          <style>{`
            @media (max-width: 400px) { .nebula-brand { display: none !important; } }
            @media (max-width: 748px) { .nebula-desktop-tabs { display: none !important; } .nebula-mobile-tabs { display: flex !important; } }
            @media (min-width: 749px) { .nebula-mobile-tabs { display: none !important; } }
          `}</style>
          <div className="bg-gradient-to-r from-[#141d36] to-[#0f1729] border-b border-cyan-900/20 p-4 flex items-center justify-between shadow-lg shadow-blue-900/10 relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all duration-500 animate-pulse" style={{animationDuration: '4s'}}>
                <div className="w-5 h-5 rounded-full bg-white group-hover:scale-110 transition-transform"></div>
              </div>
              <div className="nebula-brand">
                <h1 className="text-xl font-bold tracking-wider bg-gradient-to-r from-cyan-300 to-blue-300 text-transparent bg-clip-text">NEBULA</h1>
                <div className="text-xs text-cyan-300/80">Advanced Analytics Platform</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button className="w-9 h-9 rounded-full bg-blue-900/30 hover:bg-blue-800/50 transition-colors flex items-center justify-center border border-blue-800/40 hover:border-cyan-500/50 group">
                <Search className="w-4 h-4 text-cyan-300 group-hover:text-cyan-200" />
              </button>
              <div className="relative">
                <button className="w-9 h-9 rounded-full bg-blue-900/30 hover:bg-blue-800/50 transition-colors flex items-center justify-center border border-blue-800/40 hover:border-cyan-500/50 group">
                  <Bell className="w-4 h-4 text-cyan-300 group-hover:text-cyan-200" />
                </button>
                <div className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-md shadow-cyan-500/50 animate-pulse"></div>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-sm font-bold shadow-md shadow-blue-500/30 hover:shadow-blue-500/50 transition-shadow cursor-pointer">
                JD
              </div>
            </div>
          </div>
          
          {/* Navigation */}
          {/* Desktop tabs */}
          <div className="nebula-desktop-tabs bg-[#131c32]/80 backdrop-blur-sm border-b border-cyan-900/20 px-4 flex items-center overflow-x-auto shadow-sm shadow-blue-900/5 z-40">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-3 px-4 border-b-2 transition-all ${
                  activeTab === tab.id 
                    ? 'border-cyan-400 text-cyan-300' 
                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-blue-800/50'
                }`}
              >
                <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-cyan-300' : ''}`} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Mobile dropdown */}
          <div className="nebula-mobile-tabs bg-[#131c32]/80 backdrop-blur-sm border-b border-cyan-900/20 px-4 py-2 flex items-center justify-between shadow-sm shadow-blue-900/5 z-40 relative" ref={mobileMenuRef}>
            <button
              onClick={() => setIsMobileMenuOpen(v => !v)}
              className="w-full flex items-center justify-between gap-2 py-2 px-3 rounded-md border border-blue-900/40 bg-[#0c1525] text-gray-200"
            >
              <div className="flex items-center gap-2">
                {(() => {
                  const current = tabs.find(t => t.id === activeTab) || tabs[0]
                  const Icon = current.icon
                  return (
                    <>
                      <Icon className="w-4 h-4 text-cyan-300" />
                      <span className="text-sm">{current.label}</span>
                    </>
                  )
                })()}
              </div>
              <ChevronDown className={`w-4 h-4 text-cyan-300 transition-transform ${isMobileMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            {isMobileMenuOpen && (
              <div className="absolute left-0 right-0 top-full mt-2 mx-4 bg-[#0c1525] border border-blue-900/40 rounded-lg overflow-hidden shadow-lg z-20">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-2 px-3 py-3 text-sm ${activeTab === tab.id ? 'bg-blue-900/30 text-cyan-300' : 'text-gray-300 hover:bg-blue-900/20'}`}
                  >
                    <tab.icon className="w-4 h-4 text-cyan-300" />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {isMobileMenuOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] z-30" onClick={() => setIsMobileMenuOpen(false)} />
          )}
          
          {/* Dashboard Content */}
          <div ref={scrollContainerRef} className="flex-1 p-6 overflow-y-auto relative z-10">
            {activeTab === 'dashboard' ? (
              <>
                <div className="mb-8">
                  <h1 className="text-2xl font-bold text-white mb-1">Welcome back, <span className="bg-gradient-to-r from-cyan-400 to-blue-400 text-transparent bg-clip-text">John</span></h1>
                  <p className="text-gray-400">Here's what's happening with your projects today.</p>
                </div>
                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  {[
                    { 
                      label: "Total Users", 
                      value: "2,845", 
                      change: "+12.5%", 
                      color: "from-cyan-500 to-blue-600",
                      bgGlow: "after:bg-cyan-600/20",
                      icon: Users,
                      animate: "animate-pulse"
                    },
                    { 
                      label: "Active Sessions", 
                      value: "10.2k", 
                      change: "+8.1%", 
                      color: "from-blue-500 to-indigo-600",
                      bgGlow: "after:bg-blue-600/20",
                      icon: MousePointer
                    },
                    { 
                      label: "Conversions", 
                      value: "1,254", 
                      change: "+3.2%", 
                      color: "from-indigo-500 to-purple-600",
                      bgGlow: "after:bg-indigo-600/20",
                      icon: Zap
                    },
                    { 
                      label: "Bounce Rate", 
                      value: "24.3%", 
                      change: "-2.1%", 
                      color: "from-purple-500 to-pink-600",
                      bgGlow: "after:bg-purple-600/20",
                      icon: Activity
                    }
                  ].map((stat, index) => (
                    <div 
                      key={index} 
                      className={`bg-[#131c32]/80 backdrop-blur-sm rounded-2xl p-6 border border-blue-900/30 hover:border-cyan-900/50 
                                 transition-all duration-300 relative overflow-hidden
                                 after:absolute after:inset-0 after:rounded-2xl after:blur-3xl after:-z-10 after:opacity-40 ${stat.bgGlow}`}
                    >
                      <div className="flex items-center justify-between mb-4 relative">
                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg shadow-blue-500/20 ${stat.animate || ''}`}
                             style={{animationDuration: index % 2 === 0 ? '3s' : '4s'}}>
                          <stat.icon className="w-7 h-7 text-white" />
                        </div>
                        <span className={`text-sm font-medium px-2.5 py-1.5 rounded-full ${
                          stat.change.startsWith('+') 
                            ? 'bg-cyan-950/50 text-cyan-400 border border-cyan-600/30' 
                            : 'bg-pink-950/50 text-pink-400 border border-pink-600/30'
                        }`}>
                          {stat.change}
                        </span>
                      </div>
                      <h3 className="text-gray-400 text-sm font-medium mb-1">{stat.label}</h3>
                      <div className="text-3xl font-bold text-white">{stat.value}</div>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Chart Section */}
                  <div ref={analyticsSectionRef} className={`lg:col-span-2 bg-[#131c32]/80 backdrop-blur-sm rounded-2xl ${isTiny ? 'p-4' : 'p-6'} border border-blue-900/30 hover:border-cyan-900/50 
                                 transition-all duration-300 relative overflow-hidden
                                 after:absolute after:inset-0 after:rounded-2xl after:blur-3xl after:-z-10 after:opacity-20 after:bg-blue-600/10`}>
                    <div className={`flex ${isTiny ? 'flex-col items-start gap-3' : 'items-center justify-between'} ${isTiny ? 'mb-4' : 'mb-6'}`}>
                      <div>
                        <h2 className="font-bold text-lg bg-gradient-to-r from-cyan-300 to-blue-300 text-transparent bg-clip-text">Analytics Overview</h2>
                        <p className="text-cyan-300/70 text-sm">Performance over time</p>
                      </div>
                      <div className={`${isTiny 
                        ? 'grid grid-cols-3 gap-1 p-0.5 self-stretch w-full min-w-0 overflow-hidden ' + (isNarrow ? 'text-[10px]' : 'text-[11px]') 
                        : 'flex items-center gap-2 p-1'} bg-[#0c1525]/70 rounded-lg border border-blue-900/30`}>
                        <button className={`${isTiny 
                          ? (isNarrow ? 'px-1.5 py-1 w-full text-center' : 'px-2 py-1 w-full text-center') 
                          : 'px-3 py-1.5 text-xs'} bg-gradient-to-r from-cyan-600/30 to-blue-600/30 text-cyan-300 rounded-md shadow-sm font-medium border border-cyan-900/30 whitespace-nowrap min-w-0`}>
                          Daily
                        </button>
                        <button className={`${isTiny 
                          ? (isNarrow ? 'px-1.5 py-1 w-full text-center' : 'px-2 py-1 w-full text-center') 
                          : 'px-3 py-1.5 text-xs'} text-gray-400 hover:text-cyan-300 transition-colors rounded-md whitespace-nowrap min-w-0`}>
                          Weekly
                        </button>
                        <button className={`${isTiny 
                          ? (isNarrow ? 'px-1.5 py-1 w-full text-center' : 'px-2 py-1 w-full text-center') 
                          : 'px-3 py-1.5 text-xs'} text-gray-400 hover:text-cyan-300 transition-colors rounded-md whitespace-nowrap min-w-0`}>
                          Monthly
                        </button>
                      </div>
                    </div>
                    {/* Recharts Animated Chart */}
                    <div className={`${isTiny ? 'h-56' : 'h-72'} relative`}>
                      {/* Glow effects */}
                      <div className={`absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none ${isTiny ? 'hidden' : ''}`}>
                        <div className="w-3/4 h-1/2 rounded-full bg-cyan-500 blur-[80px]"></div>
                      </div>
                      {/* Professional Chart using Recharts */}
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={chartData}
                          margin={{ top: isTiny ? 6 : 10, right: isTiny ? 6 : 10, left: 0, bottom: isTiny ? 6 : 10 }}
                        >
                          <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.4} />
                              <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.05} />
                            </linearGradient>
                            <linearGradient id="colorSecondValue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                              <stop offset="95%" stopColor="#a855f7" stopOpacity={0.05} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid 
                            stroke="#1e3a5f" 
                            strokeDasharray="3 3" 
                            vertical={false} 
                            opacity={0.3} 
                          />
                          <XAxis 
                            dataKey="name" 
                            tick={{ fill: '#22d3ee', opacity: 0.7, fontSize: isTiny ? 8 : 10 }} 
                            axisLine={{ stroke: '#1e3a5f', opacity: 0.3 }}
                            tickLine={false}
                            interval="preserveStartEnd"
                            minTickGap={isTiny ? 12 : 8}
                          />
                          <YAxis 
                            tick={{ fill: '#22d3ee', opacity: 0.7, fontSize: isTiny ? 8 : 10 }} 
                            axisLine={{ stroke: '#1e3a5f', opacity: 0.3 }}
                            tickLine={false}
                            domain={[0, 100]}
                            tickFormatter={(value) => `${value}%`}
                            hide={isTiny}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#131c32', 
                              borderColor: '#1e3a5f',
                              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
                              color: '#fff',
                            }}
                            labelStyle={{ color: '#22d3ee' }}
                            formatter={(value) => [`${value}%`]}
                            allowEscapeViewBox={{ x: true, y: true }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="secondValue" 
                            stroke="#8b5cf6" 
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorSecondValue)"
                            strokeDasharray="5 5"
                            animationDuration={1000}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="value" 
                            stroke="#22d3ee" 
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#colorValue)"
                            animationDuration={1000}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                      {/* Animated scan line */}
                      <div className={`absolute inset-0 pointer-events-none overflow-hidden ${isTiny ? 'hidden' : ''}`}>
                        <div 
                          className="absolute top-0 bottom-0 w-[1px] bg-gradient-to-b from-cyan-400/0 via-cyan-400/50 to-cyan-400/0"
                          style={{
                            left: '75%',
                            animation: 'scanline 10s infinite linear'
                          }}
                        />
                        <style>{`
                          @keyframes scanline {
                            0% { left: 0%; }
                            100% { left: 100%; }
                          }
                        `}</style>
                      </div>
                    </div>
                  </div>
                  {/* Recent Activity */}
                  <div className="bg-[#131c32]/80 backdrop-blur-sm rounded-2xl p-6 border border-blue-900/30 hover:border-cyan-900/50 
                              transition-all duration-300 relative overflow-hidden
                              after:absolute after:inset-0 after:rounded-2xl after:blur-3xl after:-z-10 after:opacity-20 after:bg-purple-600/10">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="font-bold text-lg bg-gradient-to-r from-purple-300 to-blue-300 text-transparent bg-clip-text">Recent Activity</h2>
                        <p className="text-purple-300/70 text-sm">Latest updates</p>
                      </div>
                      <button className="text-gray-400 hover:text-cyan-300 transition-colors">
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="space-y-0">
                      {[
                        { 
                          user: "Jane Smith", 
                          action: "Created a new dashboard", 
                          time: "5 min ago", 
                          icon: PieChart,
                          color: "from-cyan-500 to-blue-600",
                          shadow: "cyan-500/30"
                        },
                        { 
                          user: "Alex Johnson", 
                          action: "Updated user permissions", 
                          time: "1 hour ago", 
                          icon: Shield,
                          color: "from-indigo-500 to-purple-600",
                          shadow: "purple-500/30"
                        },
                        { 
                          user: "Sarah Williams", 
                          action: "Generated monthly report", 
                          time: "3 hours ago", 
                          icon: FileText,
                          color: "from-blue-500 to-indigo-600",
                          shadow: "blue-500/30"
                        },
                        { 
                          user: "Mike Thompson", 
                          action: "Added new data source", 
                          time: "Yesterday", 
                          icon: Database,
                          color: "from-purple-500 to-pink-600",
                          shadow: "pink-500/30"
                        }
                      ].map((item, index) => (
                        <div 
                          key={index} 
                          className="flex items-center gap-4 py-4 border-b border-blue-900/20 last:border-0 last:pb-0 
                                   hover:bg-[#182038] -mx-6 px-6 rounded-md transition-all group"
                          style={{
                            transform: `translateY(${loading ? '10px' : '0px'})`, 
                            opacity: loading ? 0 : 1, 
                            transition: `transform 0.5s ease ${index * 0.1}s, opacity 0.5s ease ${index * 0.1}s, background-color 0.3s ease`
                          }}
                        >
                          <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg shadow-${item.shadow} group-hover:scale-105 transition-transform`}>
                            <item.icon className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm">
                              <span className="font-medium text-gray-100">{item.user}</span>{' '}
                              <span className="text-gray-400">{item.action}</span>
                            </p>
                            <div className="flex items-center gap-1 text-xs text-cyan-300/70 mt-1">
                              <Clock className="w-3 h-3" />
                              <span>{item.time}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button className="w-full mt-6 py-2 text-sm bg-[#0c1525] border border-blue-900/30 hover:border-cyan-500/50 text-cyan-300 hover:text-cyan-200 font-medium flex items-center justify-center gap-1 rounded-lg transition-colors">
                      View all activity
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            ) : activeTab === 'analytics' ? (
              <AnalyticsPanel />
            ) : activeTab === 'users' ? (
              <UsersPanel />
            ) : activeTab === 'reports' ? (
              <ReportsPanel />
            ) : (
              <SettingsPanel />
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default NebulaDashboard
