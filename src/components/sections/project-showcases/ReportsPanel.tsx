import { FileText, Download, BarChart3, PieChart, Calendar, CheckCircle2 } from 'lucide-react'

const reportCards = [
  {
    id: 'r1',
    title: 'Monthly Performance',
    desc: 'Traffic, conversion and churn overview',
    icon: BarChart3,
    gradient: 'from-cyan-500 to-blue-600'
  },
  {
    id: 'r2',
    title: 'Acquisition Channels',
    desc: 'Organic, paid and referral breakdown',
    icon: PieChart,
    gradient: 'from-indigo-500 to-purple-600'
  },
  {
    id: 'r3',
    title: 'Revenue & ARPU',
    desc: 'MRR, ARR and ARPU changes',
    icon: FileText,
    gradient: 'from-emerald-500 to-cyan-600'
  }
]

const timeline = [
  { id: 't1', date: '2025-08-01', title: 'Q3 Plan Approved', info: 'OKR alignment for growth', done: true },
  { id: 't2', date: '2025-08-08', title: 'Attribution Update', info: 'Switch to multi-touch model', done: true },
  { id: 't3', date: '2025-08-13', title: 'Data Quality Audit', info: 'Warehouse validations complete', done: false },
  { id: 't4', date: '2025-08-20', title: 'Executive Report', info: 'Board-ready deck prep', done: false }
]

const ReportsPanel = () => {
  return (
    <div className="relative z-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">Reports</h1>
          <p className="text-gray-400 text-sm sm:text-base">Prebuilt executive summaries and data packs.</p>
        </div>
        <button className="px-3 py-2 text-sm bg-[#0c1525] text-cyan-300 rounded-lg border border-blue-900/30 hover:border-cyan-600/50 flex items-center gap-2">
          <Calendar className="w-4 h-4" /> Schedule
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
        {reportCards.map((r) => (
          <div key={r.id} className="bg-[#131c32]/80 rounded-2xl p-6 border border-blue-900/30 hover:border-cyan-900/50 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${r.gradient} flex items-center justify-center`}>
                <r.icon className="w-6 h-6 text-white" />
              </div>
              <button className="text-cyan-300 text-sm flex items-center gap-1"><Download className="w-4 h-4" /> Export</button>
            </div>
            <div className="text-white font-semibold">{r.title}</div>
            <div className="text-sm text-gray-400">{r.desc}</div>
          </div>
        ))}
      </div>

      <div className="bg-[#131c32]/80 rounded-2xl p-6 border border-blue-900/30">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-cyan-300" />
          <h3 className="text-white font-semibold">Timeline</h3>
        </div>
        <div className="space-y-4">
          {timeline.map((t) => (
            <div key={t.id} className="flex items-start gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${t.done ? 'bg-emerald-900/60 border border-emerald-700/40' : 'bg-blue-900/40 border border-blue-800/40'}`}>
                <CheckCircle2 className={`w-4 h-4 ${t.done ? 'text-emerald-300' : 'text-cyan-300'}`} />
              </div>
              <div>
                <div className="text-sm text-white font-medium">{t.title}</div>
                <div className="text-xs text-gray-400">{t.info}</div>
              </div>
              <div className="ml-auto text-xs text-cyan-300/80">{t.date}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ReportsPanel


