import { useMemo, useState, useEffect } from 'react'
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Area,
  ComposedChart,
  Scatter
} from 'recharts'
import { ChevronDown, Filter } from 'lucide-react'

const AnalyticsPanel = () => {
  // Time period filter state
  const [timePeriod, setTimePeriod] = useState('7d')
  const [activeMetric, setActiveMetric] = useState('median')
  // Deprecated: previously used for React-driven scanline animation
  // Keeping state minimal for performance

  // Tiny viewport flag (<=380px)
  const [isTiny, setIsTiny] = useState(false)
  useEffect(() => {
    const updateIsTiny = () => setIsTiny(window.innerWidth <= 380)
    updateIsTiny()
    window.addEventListener('resize', updateIsTiny)
    return () => window.removeEventListener('resize', updateIsTiny)
  }, [])

  // Animate metrics with reduced frequency
  const [pageMetrics] = useState({
    loadTime: 0.7,
    viewsPerVisit: 2.7,
    bounceRate: 40.6,
    sessions: 479,
    sessionLength: 17,
    pagesPerSession: 2.0
  })
  
  
  // Load time vs bounce rate data
  const loadTimeData = useMemo(
    () => Array.from({ length: 30 }, (_, i) => ({
      x: i * 0.5,
      y: Math.max(10, 100 - (i * 3) + Math.sin(i) * 15),
      size: Math.random() * 10 + 5
    })),
    []
  )
  
  // Render time vs bounce rate data
  const renderTimeData = useMemo(
    () => Array.from({ length: 30 }, (_, i) => ({
      x: i * 0.2,
      y: Math.max(5, 80 - (i * 2.5) + Math.cos(i) * 10),
      size: Math.random() * 8 + 3
    })),
    []
  )
  
  const trafficData = useMemo(
    () => [
      { name: 'Jan', visits: 1200, signups: 320, revenue: 9.2 },
      { name: 'Feb', visits: 1400, signups: 390, revenue: 10.1 },
      { name: 'Mar', visits: 1800, signups: 520, revenue: 12.4 },
      { name: 'Apr', visits: 1600, signups: 480, revenue: 11.8 },
      { name: 'May', visits: 2100, signups: 630, revenue: 14.7 },
      { name: 'Jun', visits: 2300, signups: 700, revenue: 16.2 },
      { name: 'Jul', visits: 2500, signups: 760, revenue: 17.4 },
      { name: 'Aug', visits: 2450, signups: 740, revenue: 17.2 },
      { name: 'Sep', visits: 2600, signups: 810, revenue: 18.1 },
      { name: 'Oct', visits: 2700, signups: 860, revenue: 18.8 },
      { name: 'Nov', visits: 3000, signups: 940, revenue: 20.6 },
      { name: 'Dec', visits: 3200, signups: 1010, revenue: 22.1 }
    ],
    []
  )

  const productRevenue = useMemo(
    () => [
      { name: 'Core', value: 52000 },
      { name: 'Pro', value: 38000 },
      { name: 'Enterprise', value: 61000 },
      { name: 'Add-ons', value: 18000 }
    ],
    []
  )

  const channelShare = useMemo(
    () => [
      { name: 'Organic', value: 41, color: '#22d3ee' },
      { name: 'Paid', value: 19, color: '#8b5cf6' },
      { name: 'Referral', value: 16, color: '#06b6d4' },
      { name: 'Social', value: 24, color: '#0ea5e9' }
    ],
    []
  )

  return (
    <div className="relative z-10">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">Analytics</h1>
          <p className="text-gray-400 text-sm sm:text-base">Deep insights across traffic, conversion and revenue.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <div className="px-3 py-2 rounded-lg bg-[#0c1525] border border-blue-900/40 text-gray-300 text-sm flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-cyan-300" />
            <select
              className="bg-transparent outline-none text-gray-300 [&>option]:bg-[#0c1525] [&>option]:text-gray-300 [&>option]:border-blue-900"
              value={activeMetric}
              onChange={(e) => setActiveMetric(e.target.value)}
            >
              <option value="median" className="bg-[#0c1525] text-gray-300">Median</option>
              <option value="average" className="bg-[#0c1525] text-gray-300">Average</option>
              <option value="p90" className="bg-[#0c1525] text-gray-300">90th Percentile</option>
            </select>
          </div>
          <div className="flex items-center gap-1 bg-[#0c1525]/70 rounded-lg p-1 border border-blue-900/30 w-full sm:w-auto justify-center">
            {['24h', '7d', '30d', '90d'].map((period) => (
              <button
                key={period}
                onClick={() => setTimePeriod(period)}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors ${timePeriod === period
                  ? 'bg-gradient-to-r from-cyan-600/30 to-blue-600/30 text-cyan-300 shadow-sm font-medium border border-cyan-900/30'
                  : 'text-gray-400 hover:text-cyan-300'
                  }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main header - USERS: LAST 7 DAYS USING MEDIAN */}
      <div className={`bg-gradient-to-r from-purple-900/40 to-indigo-900/40 rounded-xl ${isTiny ? 'p-3 mb-4' : 'p-4 mb-6'} border border-purple-700/30`}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-base sm:text-lg font-bold text-purple-300 uppercase tracking-wider">Users: Last {timePeriod} using {activeMetric}</h2>
          <ChevronDown className="w-5 h-5 text-purple-300" />
        </div>
        
        {/* Performance metrics grid */}
        <div className={`grid grid-cols-1 md:grid-cols-3 ${isTiny ? 'gap-3 mb-4' : 'gap-6 mb-6'}`}>
          {/* Left chart - Load time vs bounce rate */}
          <div className={`bg-[#131c32]/80 rounded-xl ${isTiny ? 'p-3' : 'p-4'} border border-blue-900/30 relative`}>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-medium text-gray-300 uppercase">Load time vs bounce rate</h3>
              <div className="text-xs text-cyan-300">OPTIONS</div>
            </div>
            <div className={"relative group " + (isTiny ? 'h-48' : 'h-64')}>
              <div className={`absolute top-2 left-2 sm:left-10 z-10 text-[10px] sm:text-xs text-cyan-300 bg-[#0f1729]/70 px-2 py-1 rounded border border-cyan-900/30 group-hover:opacity-0 transition-opacity duration-300 pointer-events-none ${isTiny ? 'hidden' : ''}`}>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
                  <span>Median Page Load (LUX): 2.05s</span>
                </div>
              </div>
              <div className={`absolute top-1/3 left-1/4 z-10 text-xs text-cyan-300 bg-[#0f1729]/80 px-2 py-1 rounded border border-cyan-900/30 group-hover:opacity-0 transition-opacity duration-300 pointer-events-none ${isTiny ? 'hidden' : ''}`}>
                <div>Score (LUX)</div>
                <div className="text-lg font-bold text-white">57.1%</div>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={loadTimeData} margin={{ top: isTiny ? 6 : 10, right: isTiny ? 4 : 10, left: 0, bottom: isTiny ? 6 : 10 }}>
                  <defs>
                    <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1e3a5f" strokeDasharray="3 3" opacity={0.2} />
                  <XAxis 
                    dataKey="x" 
                    tick={{ fill: '#22d3ee', opacity: 0.7, fontSize: isTiny ? 8 : 10 }}
                    axisLine={{ stroke: '#1e3a5f', opacity: 0.3 }}
                    tickLine={false}
                    tickFormatter={(v) => Number(v).toFixed(1)}
                    interval="preserveStartEnd"
                    minTickGap={isTiny ? 12 : 8}
                  />
                  <YAxis 
                    tick={{ fill: '#22d3ee', opacity: 0.7, fontSize: isTiny ? 8 : 10 }}
                    axisLine={{ stroke: '#1e3a5f', opacity: 0.3 }}
                    tickLine={false}
                    hide={isTiny}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#131c32', borderColor: '#1e3a5f', color: '#fff', fontSize: isTiny ? '13px' : '12px' }}
                    labelStyle={{ color: '#22d3ee' }}
                    itemStyle={{ color: '#fff' }}
                    labelFormatter={(value) => `${value}s`}
                    formatter={(value) => [`${value}%`, 'Bounce Rate']}
                    allowEscapeViewBox={{ x: true, y: true }}
                  />
                  <Area type="monotone" dataKey="y" stroke="#22d3ee" strokeWidth={2} fillOpacity={1} fill="url(#areaGradient)" isAnimationActive={false} />
                  <Scatter name="values" dataKey="size" fill="#22d3ee" isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          {/* Right chart - Start render vs bounce rate */}
          <div className={`bg-[#131c32]/80 rounded-xl ${isTiny ? 'p-3' : 'p-4'} border border-blue-900/30 relative`}>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-medium text-gray-300 uppercase">Start render vs bounce rate</h3>
              <div className="text-xs text-cyan-300 hidden sm:block">OPTIONS</div>
            </div>
            <div className={"relative group " + (isTiny ? 'h-44' : 'h-40 sm:h-64')}>
              <div className={`absolute top-2 left-10 z-10 text-xs text-cyan-300 bg-[#0f1729]/70 px-2 py-1 rounded border border-cyan-900/30 group-hover:opacity-0 transition-opacity duration-300 pointer-events-none ${isTiny ? 'hidden' : ''}`}>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
                  <span>Median Start Render (LUX): 1.03s</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={renderTimeData} margin={{ top: isTiny ? 6 : 10, right: 0, left: 0, bottom: isTiny ? 6 : 10 }}>
                  <defs>
                    <linearGradient id="areaGradient2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1e3a5f" strokeDasharray="3 3" opacity={0.2} />
                  <XAxis 
                    dataKey="x" 
                    tick={{ fill: '#8b5cf6', opacity: 0.7, fontSize: isTiny ? 8 : 10 }}
                    axisLine={{ stroke: '#1e3a5f', opacity: 0.3 }}
                    tickLine={false}
                    tickFormatter={(v) => Number(v).toFixed(1)}
                    interval="preserveStartEnd"
                    minTickGap={isTiny ? 12 : 8}
                  />
                  <YAxis 
                    tick={{ fill: '#8b5cf6', opacity: 0.7, fontSize: isTiny ? 8 : 10 }}
                    axisLine={{ stroke: '#1e3a5f', opacity: 0.3 }}
                    tickLine={false}
                    hide={isTiny}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#131c32', borderColor: '#1e3a5f', color: '#fff', fontSize: isTiny ? '13px' : '12px' }}
                    labelStyle={{ color: '#8b5cf6' }}
                    itemStyle={{ color: '#fff' }}
                    labelFormatter={(value) => `${value}s`}
                    formatter={(value) => [`${value}%`, 'Bounce Rate']}
                    allowEscapeViewBox={{ x: true, y: true }}
                  />
                  <Area type="monotone" dataKey="y" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#areaGradient2)" isAnimationActive={false} />
                  <Scatter name="values" dataKey="size" fill="#8b5cf6" isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          {/* Sessions chart */}
          <div className={`bg-[#131c32]/80 rounded-xl ${isTiny ? 'p-3' : 'p-4'} border border-blue-900/30 relative`}>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-medium text-gray-300 uppercase">Sessions</h3>
              <div className="text-xs text-cyan-300 hidden sm:block">OPTIONS</div>
            </div>
            <div className={"relative " + (isTiny ? 'h-44' : 'h-40 sm:h-64')}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trafficData.slice(0, 7)} margin={{ top: isTiny ? 6 : 10, right: 0, left: 0, bottom: isTiny ? 6 : 10 }} barCategoryGap={isTiny ? '40%' : '20%'}>
                  <CartesianGrid stroke="#1e3a5f" strokeDasharray="3 3" opacity={0.2} vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: '#22d3ee', opacity: 0.7, fontSize: isTiny ? 8 : 10 }}
                    axisLine={{ stroke: '#1e3a5f', opacity: 0.3 }}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={isTiny ? 12 : 8}
                    hide={isTiny}
                  />
                  <YAxis 
                    tick={{ fill: '#22d3ee', opacity: 0.7, fontSize: isTiny ? 8 : 10 }}
                    axisLine={{ stroke: '#1e3a5f', opacity: 0.3 }}
                    tickLine={false}
                    hide={isTiny}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#131c32', borderColor: '#1e3a5f', color: '#fff', fontSize: isTiny ? '13px' : '12px' }}
                    labelStyle={{ color: '#22d3ee' }}
                    itemStyle={{ color: '#fff' }}
                    formatter={(value) => [`${value}`, 'Sessions']}
                    allowEscapeViewBox={{ x: true, y: true }}
                  />
                  <Bar dataKey="visits" fill="#22d3ee" radius={[4, 4, 0, 0]} isAnimationActive={false} barSize={isTiny ? 18 : undefined} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        {/* Metrics row */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 ${isTiny ? 'gap-2' : 'gap-4'}`}>
          {[
            { label: 'Page Load (LUX)', value: pageMetrics.loadTime, unit: 's', change: '+1% vs last month' },
            { label: 'Page Views (LUX)', value: pageMetrics.viewsPerVisit, unit: 'Mpv/s', change: '+2.7% vs last month' },
            { label: 'Bounce Rate (LUX)', value: pageMetrics.bounceRate, unit: '%', change: '-1.2% vs last month' },
            { label: 'Sessions (LUX)', value: pageMetrics.sessions, unit: 'K', change: '4 avg', isLarge: true },
            { label: 'Session Length (LUX)', value: pageMetrics.sessionLength, unit: 'min', change: '22 min', isLarge: true },
            { label: 'PVs Per Session (LUX)', value: pageMetrics.pagesPerSession, unit: 'pv/s', change: '2.4 pv/s', isLarge: true }
          ].map((metric, i) => (
            <div key={i} className="bg-[#131c32]/80 rounded-xl p-3 border border-blue-900/30 relative overflow-hidden">
              <div className="text-xs text-gray-400 whitespace-normal break-words leading-tight">{metric.label}</div>
              <div className="flex items-baseline gap-1">
                <div className="text-xl md:text-2xl font-bold text-white">{metric.value}</div>
                <div className="text-xs text-cyan-300">{metric.unit}</div>
              </div>
              <div className="text-[10px] text-cyan-300/70">{metric.change}</div>
              
              {/* Simplified static line instead of animated SVG */}
              <div className="absolute bottom-0 left-0 right-0 h-[60px] overflow-hidden opacity-30 pointer-events-none">
                <div 
                  className="w-full h-[1px] bg-gradient-to-r from-cyan-400/10 via-cyan-400/50 to-cyan-400/10 mt-10"
                  style={{ animationDuration: `${5 + i}s` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      


      <div className={`grid grid-cols-1 xl:grid-cols-3 ${isTiny ? 'gap-3' : 'gap-6'}`}>

        <div className={`bg-[#131c32]/80 rounded-2xl ${isTiny ? 'p-4' : 'p-6'} border border-blue-900/30 hover:border-cyan-900/50`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Revenue by Product</h3>
          </div>
          <div className={isTiny ? 'h-44' : 'h-48 sm:h-72'}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productRevenue} margin={{ top: isTiny ? 6 : 10, right: 20, left: 0, bottom: isTiny ? 6 : 0 }} barCategoryGap={isTiny ? '40%' : '20%'}>
                <CartesianGrid stroke="#1e3a5f" strokeDasharray="3 3" opacity={0.3} vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#22d3ee', opacity: 0.7, fontSize: isTiny ? 8 : 10 }} axisLine={{ stroke: '#1e3a5f', opacity: 0.3 }} tickLine={false} hide={isTiny} />
                <YAxis tick={{ fill: '#22d3ee', opacity: 0.7, fontSize: isTiny ? 8 : 10 }} axisLine={{ stroke: '#1e3a5f', opacity: 0.3 }} tickLine={false} hide={isTiny} />
                <Tooltip contentStyle={{ backgroundColor: '#131c32', borderColor: '#1e3a5f', color: '#fff', fontSize: isTiny ? '13px' : '12px' }} labelStyle={{ color: '#22d3ee' }} itemStyle={{ color: '#fff' }} allowEscapeViewBox={{ x: true, y: true }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#22d3ee" isAnimationActive={false} barSize={isTiny ? 18 : undefined} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`xl:col-span-2 bg-[#131c32]/80 rounded-2xl ${isTiny ? 'p-4' : 'p-6'} border border-blue-900/30 hover:border-cyan-900/50`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Traffic by Channel</h3>
          </div>
          <div className={isTiny ? 'h-48' : 'h-48 sm:h-72'}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip contentStyle={{ backgroundColor: '#131c32', borderColor: '#1e3a5f', color: '#fff', fontSize: isTiny ? '13px' : '12px' }} labelStyle={{ color: '#22d3ee' }} itemStyle={{ color: '#fff' }} allowEscapeViewBox={{ x: true, y: true }} />
                <Pie data={channelShare} dataKey="value" nameKey="name" innerRadius={isTiny ? 34 : 40} outerRadius={isTiny ? 56 : 70} paddingAngle={4} isAnimationActive={false}>
                  {channelShare.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className={`grid ${isTiny ? 'grid-cols-1 gap-1' : 'grid-cols-2 gap-2'} mt-2`}>
            {channelShare.map((c) => (
              <div key={c.name} className="flex items-center gap-2 text-xs text-gray-300">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: c.color }} />
                <span className="flex-1">{c.name}</span>
                <span className="text-cyan-300">{c.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsPanel