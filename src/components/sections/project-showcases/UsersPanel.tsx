import { useMemo, useState } from 'react'
import { Search, Shield, UserPlus, Filter } from 'lucide-react'

type User = {
  id: string
  name: string
  role: 'Admin' | 'Manager' | 'Member'
  email: string
  status: 'Active' | 'Invited' | 'Suspended'
}

const statusStyles: Record<User['status'], string> = {
  Active: 'bg-emerald-900/40 text-emerald-300 border-emerald-700/40',
  Invited: 'bg-cyan-900/40 text-cyan-300 border-cyan-700/40',
  Suspended: 'bg-pink-900/40 text-pink-300 border-pink-700/40'
}

const roleStyles: Record<User['role'], string> = {
  Admin: 'from-purple-500 to-pink-600',
  Manager: 'from-cyan-500 to-blue-600',
  Member: 'from-indigo-500 to-purple-600'
}

const UsersPanel = () => {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | User['status']>('All')

  const users = useMemo<User[]>(
    () => [
      { id: 'u1', name: 'Jane Smith', role: 'Admin', email: 'jane@nebula.ai', status: 'Active' },
      { id: 'u2', name: 'Alex Johnson', role: 'Manager', email: 'alex@nebula.ai', status: 'Active' },
      { id: 'u3', name: 'Sarah Williams', role: 'Member', email: 'sarah@nebula.ai', status: 'Invited' },
      { id: 'u4', name: 'Mike Thompson', role: 'Member', email: 'mike@nebula.ai', status: 'Suspended' },
      { id: 'u5', name: 'Daniel Green', role: 'Manager', email: 'daniel@nebula.ai', status: 'Active' },
      { id: 'u6', name: 'Heather Clark', role: 'Member', email: 'heather@nebula.ai', status: 'Active' },
      { id: 'u7', name: 'Polly Adams', role: 'Member', email: 'polly@nebula.ai', status: 'Invited' }
    ],
    []
  )

  const filtered = users.filter((u) => {
    const matchesQuery = [u.name, u.email, u.role].join(' ').toLowerCase().includes(query.toLowerCase())
    const matchesFilter = filter === 'All' ? true : u.status === filter
    return matchesQuery && matchesFilter
  })

  return (
    <div className="relative z-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">Users</h1>
          <p className="text-gray-400 text-sm sm:text-base">Manage members, roles and invitations.</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-2 text-sm bg-gradient-to-br from-cyan-500 to-blue-600 text-white rounded-lg border border-cyan-700/40 hover:shadow-lg hover:shadow-cyan-500/20 transition-all flex items-center gap-2">
            <UserPlus className="w-4 h-4" /> Invite
          </button>
        </div>
      </div>

      <div className="bg-[#131c32]/80 rounded-2xl p-4 border border-blue-900/30 mb-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-cyan-300 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0c1525] text-gray-200 outline-none border border-blue-900/40 focus:border-cyan-600/50 text-sm"
              placeholder="Search users by name, email, role..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-2 rounded-lg bg-[#0c1525] border border-blue-900/40 text-gray-300 text-sm flex items-center gap-2">
              <Filter className="w-4 h-4 text-cyan-300" />
              <select
                className="bg-transparent outline-none"
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
              >
                <option value="All">All</option>
                <option value="Active">Active</option>
                <option value="Invited">Invited</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto bg-[#131c32]/80 rounded-2xl border border-blue-900/30">
        <table className="min-w-full">
          <thead>
            <tr className="text-left text-[10px] sm:text-xs uppercase tracking-wider text-gray-400 border-b border-blue-900/30">
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-b border-blue-900/20 hover:bg-[#182038] transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${roleStyles[u.role]} flex items-center justify-center text-xs font-bold`}>{u.name.split(' ').map((n) => n[0]).join('')}</div>
                    <div>
                      <div className="text-sm text-white font-medium">{u.name}</div>
                      <div className="text-xs text-gray-400">Member since 2023</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm text-gray-200">
                    <Shield className="w-4 h-4 text-cyan-300" /> {u.role}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-300">{u.email}</td>
                <td className="px-6 py-4">
                  <span className={`text-xs px-2 py-1 rounded-md border ${statusStyles[u.status]}`}>{u.status}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-cyan-300 hover:text-cyan-200 text-sm">Manage</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default UsersPanel


