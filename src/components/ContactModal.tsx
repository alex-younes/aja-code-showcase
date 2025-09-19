import { Mail, Phone, Send, MessageCircle, Clock, X } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getBreakpointBand, type BreakpointBand } from '../constants/responsive'
import { TEXT } from '../constants'

interface ContactModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const backdropVariants = {
    show: { opacity: 1, transition: { duration: 0.2 } },
    hide: { opacity: 0, transition: { duration: 0.2 }, pointerEvents: 'none' as const }
  }
  const wrapperVariants = {
    show: { pointerEvents: 'auto' as const },
    hide: { pointerEvents: 'none' as const }
  }
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })

  const [breakpoint, setBreakpoint] = useState<BreakpointBand>('lg')
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<null | { ok: boolean; error?: string }>(null)
  const [errors, setErrors] = useState<{ name?: string; email?: string; subject?: string; message?: string }>({})
  const [scrollTop, setScrollTop] = useState(0)
  const [scrollHeight, setScrollHeight] = useState(0)
  const [clientHeight, setClientHeight] = useState(0)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const bodyOverflowRef = useRef<string>('')
  const htmlOverflowRef = useRef<string>('')

  useEffect(() => {
    const update = () => setBreakpoint(getBreakpointBand(window.innerWidth))
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  // Handle scroll updates
  useEffect(() => {
    const handleScroll = () => {
      if (scrollContainerRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current
        setScrollTop(scrollTop)
        setScrollHeight(scrollHeight)
        setClientHeight(clientHeight)
      }
    }

    const scrollContainer = scrollContainerRef.current
    if (scrollContainer) {
      handleScroll() // Initial call
      scrollContainer.addEventListener('scroll', handleScroll)
      const resizeObserver = new ResizeObserver(handleScroll)
      resizeObserver.observe(scrollContainer)
      
      return () => {
        scrollContainer.removeEventListener('scroll', handleScroll)
        resizeObserver.disconnect()
      }
    }
  }, [isOpen])

  // Prevent page scroll when modal is open; restore immediately on close
  useEffect(() => {
    if (isOpen) {
      bodyOverflowRef.current = document.body.style.overflow || ''
      htmlOverflowRef.current = document.documentElement.style.overflow || ''
      document.body.style.overflow = 'hidden'
      document.documentElement.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = bodyOverflowRef.current
        document.documentElement.style.overflow = htmlOverflowRef.current
      }
    } else {
      // ensure restoration even if effect re-runs while closing
      document.body.style.overflow = bodyOverflowRef.current || ''
      document.documentElement.style.overflow = htmlOverflowRef.current || ''
    }
  }, [isOpen])

  const isXxs = breakpoint === 'xxs'
  const isMdOrBelow = breakpoint === 'xxs' || breakpoint === 'xs' || breakpoint === 'sx' || breakpoint === 'sm' || breakpoint === 'md'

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

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={wrapperVariants}
          initial="show"
          animate="show"
          exit="hide"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            variants={backdropVariants}
            initial="hide"
            animate="show"
            exit="hide"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={handleBackdropClick}
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20, pointerEvents: 'none' }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-5xl max-h-[90vh] bg-gradient-to-br from-[#2a2a2a] via-[#313131] to-[#262626] rounded-3xl shadow-2xl border border-gray-600/30 flex flex-col overflow-visible"
          >
            {/* Static Header with Close Button */}
            <div className="absolute top-0 right-0 z-20" style={{ transform: 'translate(35%, -35%)' }}>
              <button
                onClick={onClose}
                className="w-12 h-12 rounded-full bg-white hover:bg-gray-200 text-red-600 hover:text-red-700 flex items-center justify-center shadow-lg transition-all duration-300 focus:outline-none border border-gray-300"
                aria-label="Close modal"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Custom Scrollbar Track */}
            <div ref={trackRef} className="absolute right-4 top-16 bottom-4 w-1 bg-gray-700/30 rounded-full z-10">
              {scrollHeight > clientHeight && trackRef.current && (
                (() => {
                  const trackH = trackRef.current!.clientHeight
                  const thumbH = Math.max((clientHeight / scrollHeight) * trackH, 24) // min 24px
                  const maxTop = trackH - thumbH
                  const progress = scrollTop / (scrollHeight - clientHeight)
                  const topPx = progress * maxTop
                  return (
                    <div
                      className="absolute left-0 right-0 bg-gray-500 rounded-full cursor-pointer"
                      style={{ height: thumbH, top: topPx }}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        const startY = e.clientY
                        const handleMouseMove = (e: MouseEvent) => {
                          const deltaY = e.clientY - startY
                          const newTop = Math.min(Math.max(topPx + deltaY, 0), maxTop)
                          const newScroll = (newTop / maxTop) * (scrollHeight - clientHeight)
                          if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = newScroll
                        }
                        const handleMouseUp = () => {
                          document.removeEventListener('mousemove', handleMouseMove)
                          document.removeEventListener('mouseup', handleMouseUp)
                        }
                        document.addEventListener('mousemove', handleMouseMove)
                        document.addEventListener('mouseup', handleMouseUp)
                      }}
                    />
                  )
                })()
              )}
            </div>

            {/* Scrollable Content */}
            <div ref={scrollContainerRef} className="overflow-y-auto flex-1 p-8 pt-16 pr-12 scrollbar-custom">
              {/* Header */}
              <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-2xl mb-6 border border-cyan-400/30">
                  <Mail className="w-8 h-8 text-cyan-400" />
                </div>
                <h2 className={`font-bold text-white leading-tight mb-4 ${isXxs ? 'text-2xl' : 'text-3xl md:text-4xl'}`}>
                  {TEXT.contact.headerTitle}
                </h2>
                <p className={`text-gray-300 max-w-2xl mx-auto leading-relaxed ${isXxs ? 'text-base' : 'text-lg'}`}>
                  {TEXT.contact.headerBody}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 md:gap-8">
                {/* Contact Info Cards */}
                <div className="lg:col-span-2 flex flex-col items-center justify-center order-2 lg:order-1">
                  {/* Phone Card */}
                  <div className="relative overflow-hidden bg-gray-900/20 backdrop-blur-md rounded-3xl border border-gray-400/40">
                    <div className={`relative ${isXxs ? 'p-3' : 'p-6 md:p-8'}`}>
                      <div className={`flex items-center ${isXxs ? 'gap-3 mb-3' : 'gap-4 mb-5 md:mb-6'}`}>
                        <div className={`${isXxs ? 'w-9 h-9' : 'w-12 h-12 md:w-14 md:h-14'} bg-gray-800/60 backdrop-blur-sm border border-gray-500/40 rounded-2xl flex items-center justify-center text-white shadow-lg`}>
                          <Phone className={`${isXxs ? 'h-4 w-4' : 'h-5 w-5 md:h-7 md:w-7'}`} />
                        </div>
                        <div className="min-w-0">
                          <h3 className={`font-bold text-white ${isXxs ? 'text-lg' : 'text-xl md:text-2xl'}`}>{TEXT.contact.phoneTitle}</h3>
                          <p className={`text-gray-300 ${isXxs ? 'text-xs' : 'text-sm md:text-base'}`}>{TEXT.contact.phoneSubtitle}</p>
                        </div>
                      </div>

                      <div className={`flex flex-row lg:flex-col space-y-0 lg:space-y-4 ${isXxs ? 'gap-2' : 'gap-3 md:gap-4'} lg:gap-0`}>
                        <a
                          href={`tel:${TEXT.contact.phonePrimaryNumber.replace(/[^+\d]/g, '')}`}
                          className={`flex-1 flex items-center justify-between ${isXxs ? 'px-3 py-2 rounded-lg' : 'px-4 py-3 rounded-xl md:px-4 md:py-4 md:rounded-2xl'} bg-gray-800/50 border border-gray-400/40 hover:bg-gray-700/50 hover:border-gray-300/60 transition-all duration-300 group`}
                        >
                          <div>
                            <div className={`${isXxs ? 'text-[10px]' : 'text-sm'} text-gray-400 mb-1`}>{TEXT.contact.phonePrimaryLabel}</div>
                            <div className={`${isXxs ? 'text-sm' : 'text-base md:text-lg'} font-semibold text-white`}>{TEXT.contact.phonePrimaryNumber}</div>
                          </div>
                          <div className={`${isXxs ? 'w-7 h-7' : 'w-9 h-9 md:w-10 md:h-10'} bg-gray-800/60 rounded-xl flex items-center justify-center group-hover:bg-gray-700/60 transition-colors`}>
                            <Phone className={`${isXxs ? 'h-3.5 w-3.5' : 'h-4 w-4 md:h-5 md:w-5'} text-gray-300`} />
                          </div>
                        </a>

                        <a
                          href={`https://wa.me/${TEXT.contact.whatsappNumber.replace(/[^\d]/g, '')}`}
                          target="_blank"
                          rel="noreferrer noopener"
                          className={`flex-1 flex items-center justify-between ${isXxs ? 'px-3 py-2 rounded-lg' : 'px-4 py-3 rounded-xl md:px-4 md:py-4 md:rounded-2xl'} bg-gradient-to-r from-gray-800/60 to-gray-700/60 border border-gray-500/40 hover:from-gray-700/60 hover:to-gray-600/60 hover:border-gray-400/60 transition-all duration-300 group`}
                        >
                          <div>
                            <div className={`${isXxs ? 'text-[10px]' : 'text-sm'} text-gray-400 mb-1`}>{TEXT.contact.whatsappLabel}</div>
                            <div className={`${isXxs ? 'text-sm' : 'text-base md:text-lg'} font-semibold text-white`}>{TEXT.contact.whatsappNumber}</div>
                          </div>
                          <div className={`${isXxs ? 'w-7 h-7' : 'w-9 h-9 md:w-10 md:h-10'} bg-gray-800/60 rounded-xl flex items-center justify-center group-hover:bg-gray-700/60 transition-colors`}>
                            <MessageCircle className={`${isXxs ? 'h-3.5 w-3.5' : 'h-4 w-4 md:h-5 md:w-5'} text-gray-300`} />
                          </div>
                        </a>
                      </div>

                      <div className={`${isXxs ? 'mt-3 p-2 rounded-lg' : 'mt-5 p-3 rounded-xl md:mt-6 md:p-4 md:rounded-2xl'} flex items-center gap-3 bg-gray-800/40 border border-gray-400/40`}>
                        <Clock className={`${isXxs ? 'h-4 w-4' : 'h-5 w-5'} text-gray-400`} />
                        <div className={`${isXxs ? 'text-[11px]' : 'text-sm md:text-base'}`}>
                          <div className="text-gray-300">{TEXT.contact.availabilityLabel}</div>
                          <div className="text-white font-medium">{TEXT.contact.availabilityHours}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact Form */}
                <div className="lg:col-span-3 order-1 lg:order-2">
                  <div className="bg-gray-900/30 backdrop-blur-md rounded-2xl border border-gray-400/40 p-4">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 bg-gray-800/60 backdrop-blur-sm border border-gray-500/40 rounded-xl flex items-center justify-center text-white">
                        <Mail className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-lg">{TEXT.contact.formTitle}</h3>
                        <p className="text-gray-300 text-sm">{TEXT.contact.formSubtitle}</p>
                      </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-gray-300">{TEXT.contact.nameLabel}</label>
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder={TEXT.contact.namePlaceholder}
                            className={`w-full px-4 py-3 rounded-xl bg-gray-800/50 border ${errors.name ? 'border-red-500/70' : 'border-gray-400/40'} text-white placeholder:text-gray-400 outline-none focus:ring-2 ${errors.name ? 'focus:ring-red-400/40' : 'focus:ring-white/20'} focus:border-gray-300/60 transition-all duration-300`}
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
                            className={`w-full px-4 py-3 rounded-xl bg-gray-800/50 border ${errors.email ? 'border-red-500/70' : 'border-gray-400/40'} text-white placeholder:text-gray-400 outline-none focus:ring-2 ${errors.email ? 'focus:ring-red-400/40' : 'focus:ring-white/20'} focus:border-gray-300/60 transition-all duration-300`}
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
                          className={`w-full px-4 py-3 rounded-xl bg-gray-800/50 border ${errors.subject ? 'border-red-500/70' : 'border-gray-400/40'} text-white placeholder:text-gray-400 outline-none focus:ring-2 ${errors.subject ? 'focus:ring-red-400/40' : 'focus:ring-white/20'} focus:border-gray-300/60 transition-all duration-300`}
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
                          rows={5}
                          className={`w-full px-4 py-3 rounded-xl bg-gray-800/50 border ${errors.message ? 'border-red-500/70' : 'border-gray-400/40'} text-white placeholder:text-gray-400 outline-none focus:ring-2 ${errors.message ? 'focus:ring-red-400/40' : 'focus:ring-white/20'} focus:border-gray-300/60 transition-all duration-300 resize-none`}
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
                          className={`group relative bg-gray-800/60 border border-gray-400/40 text-white font-semibold shadow-lg hover:bg-gray-700/60 hover:border-gray-300/60 transition-all duration-300 hover:scale-105 ${isXxs ? 'px-3 py-2 text-sm rounded-lg' : 'px-6 py-3 rounded-xl'} ${sending ? 'opacity-70 cursor-not-allowed' : ''}`}
                          disabled={sending}
                        >
                          <div className={`relative flex items-center ${isXxs ? 'gap-1' : 'gap-2'}`}>
                            <span>{sending ? 'Sending…' : (isMdOrBelow ? 'Send' : TEXT.contact.sendLong)}</span>
                            <Send className={`${isXxs ? 'h-3 w-3' : 'h-4 w-4'} group-hover:translate-x-1 transition-transform duration-300`} />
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
            
            {/* Custom scrollbar styles */}
            <style>{`
              .scrollbar-custom {
                scrollbar-width: none; /* Firefox */
                -ms-overflow-style: none; /* IE and Edge */
              }
              .scrollbar-custom::-webkit-scrollbar {
                display: none; /* Chrome, Safari and Opera */
              }
            `}</style>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
