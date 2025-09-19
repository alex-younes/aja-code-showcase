import { Mail, Phone, Send, MessageCircle, Clock, MapPin } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getBreakpointBand, type BreakpointBand, SECTION_MIN_HEIGHT_PX } from '../../constants/responsive'
import { TEXT } from '../../constants'

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })

  const [breakpoint, setBreakpoint] = useState<BreakpointBand>('lg')

  useEffect(() => {
    const update = () => setBreakpoint(getBreakpointBand(window.innerWidth))
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const isXxs = breakpoint === 'xxs'

  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<null | { ok: boolean; error?: string }>(null)
  const [errors, setErrors] = useState<{ name?: string; email?: string; subject?: string; message?: string }>({})

  const validateForm = () => {
    const next: { name?: string; email?: string; subject?: string; message?: string } = {}
    if (!formData.name || formData.name.trim().length < 2) next.name = 'Please enter your full name.'
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
    if (!formData.email || !emailRe.test(formData.email)) next.email = 'Please enter a valid email address.'
    if (!formData.subject || formData.subject.trim().length < 3) next.subject = 'Subject must be at least 3 characters.'
    if (!formData.message || formData.message.trim().length < 10) next.message = 'Message must be at least 10 characters.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    setResult(null)
    try {
      // Client-side validation
      if (!validateForm()) {
        setResult({ ok: false, error: 'Please fix the highlighted fields.' })
        return
      }

      // Timeout protection
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000)

      const resp = await fetch('/.netlify/functions/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message
        }),
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      let data: { ok?: boolean; error?: string } | null = null
      try { data = await resp.json() } catch { /* ignore */ }

      if (!resp.ok || !data?.ok) {
        setResult({ ok: false, error: data?.error || 'Failed to send' })
        return
      }

      setResult({ ok: true })
      setFormData({ name: '', email: '', subject: '', message: '' })
      setErrors({})
    } catch {
      setResult({ ok: false, error: 'Network error' })
    } finally {
      setSending(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const minHeightPx = SECTION_MIN_HEIGHT_PX.contact[breakpoint]
  return (
    <section
      id="contact"
      className="relative text-gray-100 mt-8 md:mt-12"
      style={{ minHeight: `${minHeightPx}px` }}
    >
      <div className="max-w-7xl mx-auto px-8 sm:px-12 md:px-16 lg:px-28 xl:px-32 pt-16 md:pt-20 pb-16 md:pb-20">
        {/* Header */}
        <div className="text-center mb-16 md:mb-20">
          <h2 className={`font-bold text-white leading-tight mb-6 ${isXxs ? 'text-3xl' : 'text-4xl md:text-5xl'}`}>
            {TEXT.contact.headerTitle}
          </h2>
          <p className={`text-gray-300 max-w-3xl mx-auto leading-relaxed ${isXxs ? 'text-lg' : 'text-xl'}`}>
            {TEXT.contact.headerBody}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 md:gap-12">
          {/* Contact Info Cards */}
          <div className="lg:col-span-2 space-y-6">
            {/* Phone Card */}
            <div className="group relative overflow-hidden bg-gray-900/20 backdrop-blur-md rounded-3xl border border-gray-400/40 hover:border-gray-300/60 transition-all duration-500 hover:shadow-xl hover:shadow-gray-900/50 hover:scale-[1.02]">
              <div className={`relative ${isXxs ? 'p-6' : 'p-8'}`}>
                <div className={`flex items-center ${isXxs ? 'gap-3' : 'gap-4'} mb-6`}>
                  <div className={`${isXxs ? 'w-12 h-12' : 'w-14 h-14'} bg-gray-800/60 backdrop-blur-sm border border-gray-500/40 rounded-2xl flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
                    <Phone className={`${isXxs ? 'h-6 w-6' : 'h-7 w-7'}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className={`font-bold text-white ${isXxs ? 'text-xl' : 'text-2xl'}`}>{TEXT.contact.phoneTitle}</h3>
                    <p className={`text-gray-300 ${isXxs ? 'text-sm' : 'text-base'}`}>{TEXT.contact.phoneSubtitle}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <a
                    href={`tel:${TEXT.contact.phonePrimaryNumber.replace(/[^+\d]/g, '')}`}
                    className="flex items-center justify-between p-4 rounded-2xl bg-gray-800/50 border border-gray-400/40 hover:bg-gray-700/50 hover:border-gray-300/60 transition-all duration-300 group"
                  >
                    <div>
                      <div className="text-sm text-gray-400 mb-1">{TEXT.contact.phonePrimaryLabel}</div>
                      <div className="text-lg font-semibold text-white">{TEXT.contact.phonePrimaryNumber}</div>
                    </div>
                    <div className="w-10 h-10 bg-gray-800/60 rounded-xl flex items-center justify-center group-hover:bg-gray-700/60 transition-colors">
                      <Phone className="h-5 w-5 text-gray-300" />
                    </div>
                  </a>

                  <a
                    href={`https://wa.me/${TEXT.contact.whatsappNumber.replace(/[^\d]/g, '')}`}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center justify-between p-4 rounded-2xl bg-gray-800/50 border border-gray-400/40 hover:bg-gray-700/50 hover:border-gray-300/60 transition-all duration-300 group"
                  >
                    <div>
                      <div className="text-sm text-gray-400 mb-1">{TEXT.contact.whatsappLabel}</div>
                      <div className="text-lg font-semibold text-white">{TEXT.contact.whatsappNumber}</div>
                    </div>
                    <div className="w-10 h-10 bg-gray-800/60 rounded-xl flex items-center justify-center group-hover:bg-gray-700/60 transition-colors">
                      <MessageCircle className="h-5 w-5 text-gray-300" />
                    </div>
                  </a>
                </div>

                <div className="mt-6 flex items-center gap-3 p-4 rounded-2xl bg-gray-800/40 border border-gray-400/40">
                  <Clock className="h-5 w-5 text-gray-400" />
                  <div className="text-sm">
                    <div className="text-gray-300">{TEXT.contact.availabilityLabel}</div>
                    <div className="text-white font-medium">{TEXT.contact.availabilityHours}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Location Card */}
            <div className="group relative overflow-hidden bg-gray-900/20 backdrop-blur-md rounded-3xl border border-gray-400/40 hover:border-gray-300/60 transition-all duration-500 hover:shadow-xl hover:shadow-gray-900/50 hover:scale-[1.02]">
              <div className={`relative ${isXxs ? 'p-6' : 'p-8'}`}>
                <div className={`flex items-center ${isXxs ? 'gap-3' : 'gap-4'} mb-6`}>
                  <div className={`${isXxs ? 'w-12 h-12' : 'w-14 h-14'} bg-gray-800/60 backdrop-blur-sm border border-gray-500/40 rounded-2xl flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
                    <MapPin className={`${isXxs ? 'h-6 w-6' : 'h-7 w-7'}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className={`font-bold text-white ${isXxs ? 'text-xl' : 'text-2xl'}`}>{TEXT.contact.locationTitle}</h3>
                    <p className={`text-gray-300 ${isXxs ? 'text-sm' : 'text-base'}`}>{TEXT.contact.locationSubtitle}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-lg font-semibold text-white">{TEXT.contact.locationBodyTitle}</div>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {TEXT.contact.locationBody}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-3">
            <div className="group relative overflow-hidden bg-gray-900/20 backdrop-blur-md rounded-3xl border border-gray-400/40 hover:border-gray-300/60 transition-all duration-500 hover:shadow-xl hover:shadow-gray-900/50">
              <div className={`relative ${isXxs ? 'p-6' : 'p-8 md:p-10'}`}>
                <div className={`flex items-center ${isXxs ? 'gap-3' : 'gap-4'} mb-8`}>
                  <div className={`${isXxs ? 'w-12 h-12' : 'w-14 h-14'} bg-gray-800/60 backdrop-blur-sm border border-gray-500/40 rounded-2xl flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
                    <Mail className={`${isXxs ? 'h-6 w-6' : 'h-7 w-7'}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className={`font-bold text-white ${isXxs ? 'text-xl' : 'text-2xl'}`}>{TEXT.contact.formTitle}</h3>
                    <p className={`text-gray-300 ${isXxs ? 'text-sm' : 'text-base'}`}>{TEXT.contact.formSubtitle}</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-300">{TEXT.contact.nameLabel}</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder={TEXT.contact.namePlaceholder}
                        className={`w-full px-4 py-4 rounded-2xl bg-gray-800/50 border ${errors.name ? 'border-red-500/70' : 'border-gray-400/40'} text-white placeholder:text-gray-400 outline-none focus:ring-2 ${errors.name ? 'focus:ring-red-400/40' : 'focus:ring-white/20'} focus:border-gray-300/60 transition-all duration-300 hover:bg-gray-700/50`}
                        required
                      />
                      {errors.name && <div className="text-red-400 text-xs">{errors.name}</div>}
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-300">{TEXT.contact.emailLabel}</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder={TEXT.contact.emailPlaceholder}
                        className={`w-full px-4 py-4 rounded-2xl bg-gray-800/50 border ${errors.email ? 'border-red-500/70' : 'border-gray-400/40'} text-white placeholder:text-gray-400 outline-none focus:ring-2 ${errors.email ? 'focus:ring-red-400/40' : 'focus:ring-white/20'} focus:border-gray-300/60 transition-all duration-300 hover:bg-gray-700/50`}
                        required
                      />
                      {errors.email && <div className="text-red-400 text-xs">{errors.email}</div>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-300">{TEXT.contact.subjectLabel}</label>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      placeholder={TEXT.contact.subjectPlaceholder}
                      className={`w-full px-4 py-4 rounded-2xl bg-gray-800/50 border ${errors.subject ? 'border-red-500/70' : 'border-gray-400/40'} text-white placeholder:text-gray-400 outline-none focus:ring-2 ${errors.subject ? 'focus:ring-red-400/40' : 'focus:ring-white/20'} focus:border-gray-300/60 transition-all duration-300 hover:bg-gray-700/50`}
                    />
                    {errors.subject && <div className="text-red-400 text-xs">{errors.subject}</div>}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-300">{TEXT.contact.messageLabel}</label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      placeholder={TEXT.contact.messagePlaceholder}
                      rows={6}
                      className={`w-full px-4 py-4 rounded-2xl bg-gray-800/50 border ${errors.message ? 'border-red-500/70' : 'border-gray-400/40'} text-white placeholder:text-gray-400 outline-none focus:ring-2 ${errors.message ? 'focus:ring-red-400/40' : 'focus:ring-white/20'} focus:border-gray-300/60 transition-all duration-300 hover:bg-gray-700/50 resize-none`}
                      required
                    />
                    {errors.message && <div className="text-red-400 text-xs">{errors.message}</div>}
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    <div className="flex flex-col gap-1 text-sm text-gray-400">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-[#00ffff] rounded-full animate-pulse" />
                        <span>{TEXT.contact.responseLabel}</span>
                      </div>
                      <span className="ml-4">{TEXT.contact.responseTime}</span>
                    </div>
                    <button
                      type="submit"
                      className={`group relative bg-gray-800/60 border border-gray-400/40 rounded-2xl text-white font-semibold shadow-lg hover:bg-gray-700/60 hover:border-gray-300/60 transition-all duration-300 hover:scale-105 overflow-hidden ${
                        isXxs ? 'px-4 py-2 text-sm' : breakpoint === 'xs' || breakpoint === 'sx' || breakpoint === 'sm' ? 'px-5 py-3 text-sm' : 'px-8 py-4 text-lg'
                      } ${sending ? 'opacity-70 cursor-not-allowed' : ''}`}
                      disabled={sending}
                    >
                      <div className={`relative flex items-center ${isXxs ? 'gap-2' : 'gap-3'}`}>
                        <span>{sending ? 'Sending…' : (isXxs || breakpoint === 'xs' || breakpoint === 'sx' || breakpoint === 'sm' ? TEXT.contact.sendShort : TEXT.contact.sendLong)}</span>
                        <Send className={`${isXxs || breakpoint === 'xs' || breakpoint === 'sx' || breakpoint === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} group-hover:translate-x-1 transition-transform duration-300`} />
                      </div>
                    </button>
                  </div>
                  {result && (
                    <div className={`mt-3 text-sm ${result.ok ? 'text-emerald-400' : 'text-red-400'}`}>
                      {result.ok ? 'Message sent successfully.' : `Error: ${result.error || 'Failed to send'}`}
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
