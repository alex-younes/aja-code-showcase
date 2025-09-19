import { useState } from 'react'
import { Bell, Shield, User, Save } from 'lucide-react'

const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
  <button
    onClick={() => onChange(!checked)}
    className={`w-12 h-6 rounded-full transition-colors ${checked ? 'bg-cyan-600/80' : 'bg-blue-900/60'} relative`}
  >
    <span
      className={`absolute top-0.5 ${checked ? 'right-0.5' : 'left-0.5'} w-5 h-5 rounded-full bg-white/90 shadow transition-all`}
    />
  </button>
)

type NotifyKey = 'marketing' | 'system' | 'weekly'

const SettingsPanel = () => {
  const [profile, setProfile] = useState({ name: 'John Doe', email: 'john@nebula.ai' })
  const [notify, setNotify] = useState<Record<NotifyKey, boolean>>({ marketing: true, system: true, weekly: false })
  const [security, setSecurity] = useState({ twoFactor: true, sessions: true })

  return (
    <div className="relative z-10">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">Settings</h1>
        <p className="text-gray-400 text-sm sm:text-base">Personal preferences and workspace configuration.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#131c32]/80 rounded-2xl p-5 sm:p-6 border border-blue-900/30">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-cyan-300" />
              <h3 className="text-white font-semibold">Profile</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400">Name</label>
                <input
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-[#0c1525] text-gray-200 outline-none border border-blue-900/40 focus:border-cyan-600/50"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs text-gray-400">Email</label>
                <input
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-[#0c1525] text-gray-200 outline-none border border-blue-900/40 focus:border-cyan-600/50"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                />
              </div>
            </div>
            <button className="mt-4 px-3 py-2 text-sm bg-gradient-to-br from-cyan-500 to-blue-600 text-white rounded-lg border border-cyan-700/40 flex items-center gap-2">
              <Save className="w-4 h-4" /> Save changes
            </button>
          </div>

          <div className="bg-[#131c32]/80 rounded-2xl p-5 sm:p-6 border border-blue-900/30">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5 text-cyan-300" />
              <h3 className="text-white font-semibold">Notifications</h3>
            </div>
            <div className="space-y-3">
              {([
                { key: 'marketing', label: 'Product updates & tips' },
                { key: 'system', label: 'System alerts' },
                { key: 'weekly', label: 'Weekly summary' }
              ] as Array<{ key: NotifyKey; label: string }>).map((n) => (
                <div key={n.key} className="flex items-center justify-between">
                  <div className="text-sm text-gray-300">{n.label}</div>
                  <Toggle checked={notify[n.key]} onChange={(v) => setNotify({ ...notify, [n.key]: v })} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[#131c32]/80 rounded-2xl p-6 border border-blue-900/30">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-cyan-300" />
              <h3 className="text-white font-semibold">Security</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-300">Two-factor authentication</div>
                <Toggle checked={security.twoFactor} onChange={(v) => setSecurity({ ...security, twoFactor: v })} />
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-300">Notify on new sign-in</div>
                <Toggle checked={security.sessions} onChange={(v) => setSecurity({ ...security, sessions: v })} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPanel


