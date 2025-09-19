import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, Wifi, Signal } from 'lucide-react'
import { BatteryFull as PhBatteryFull } from '@phosphor-icons/react'
import NebulaDashboard from './project-showcases/NebulaDashboard'
import GourmetTable from './project-showcases/GourmetTable'
import QuantumStore from './project-showcases/QuantumStore'
import { computeTabletPreviewLayout } from '../../constants/tabletAndtabletProject-resposivness'
import { TEXT } from '../../constants'

//DELETED

export default function ProjectsSection() {
  const [activeProject, setActiveProject] = useState(0)
  const [showPreview, setShowPreview] = useState(false)
  const screenRef = useRef<HTMLDivElement | null>(null)
  const frameContainerRef = useRef<HTMLDivElement | null>(null)
  const [containerWidth, setContainerWidth] = useState<number>(0)
  const [localTime, setLocalTime] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  )

  // Observe container width to adapt tablet layout responsively
  useEffect(() => {
    const el = frameContainerRef.current
    if (!el) return
    const obs = new ResizeObserver(entries => {
      for (const entry of entries) {
        const cw = Math.floor(entry.contentRect.width)
        setContainerWidth(cw)
      }
    })
    obs.observe(el)
    // initial
    setContainerWidth(el.getBoundingClientRect().width)
    return () => obs.disconnect()
  }, [])

  // Update displayed local time periodically
  useEffect(() => {
    const update = () => setLocalTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    update()
    const id = setInterval(update, 1000 * 30)
    return () => clearInterval(id)
  }, [])

  const layout = useMemo(() => computeTabletPreviewLayout(containerWidth || 0), [containerWidth])
  const compactList = containerWidth > 0 && containerWidth <= 450
  // Keep arrow buttons inside viewport across all window sizes
  const [arrowShiftPx, setArrowShiftPx] = useState<number>(0)
  useEffect(() => {
    const recompute = () => {
      const el = frameContainerRef.current
      if (!el) { setArrowShiftPx(0); return }
      const rect = el.getBoundingClientRect()
      const desired = (layout.arrowGapPx + 1)
      const margin = 8 // minimum visible gap to viewport edges
      const leftAllowed = Math.max(0, Math.floor(rect.left - margin))
      const rightAllowed = Math.max(0, Math.floor(window.innerWidth - margin - rect.right))
      const safeShift = Math.max(0, Math.min(desired, leftAllowed, rightAllowed))
      setArrowShiftPx(safeShift)
    }
    recompute()
    window.addEventListener('resize', recompute, { passive: true } as EventListenerOptions)
    return () => window.removeEventListener('resize', recompute as unknown as EventListener)
  }, [containerWidth, layout.arrowGapPx])

  const nextProject = () => {
    setActiveProject((prev) => (prev + 1) % projects.length)
  }

  const prevProject = () => {
    setActiveProject((prev) => (prev - 1 + projects.length) % projects.length)
  }
  
  const togglePreview = () => {
    setShowPreview(!showPreview)
  }

  const stopOuterScroll = (e: React.UIEvent) => {
    // Keep scroll events inside the tablet; allow default to let inner content scroll
    e.stopPropagation()
  }

  return (
    <section id="projects" className="min-h-screen flex flex-col items-center justify-center py-12 md:py-16">
      {/* Section Header */}
      <div className="text-center mb-16 max-w-3xl mx-auto px-6">
        <h3 className="text-2xl md:text-3xl font-semibold text-gray-300 uppercase tracking-wider mb-2">
          {TEXT.projects.sectionKicker}
        </h3>
        <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-6">
          {TEXT.projects.sectionTitle}
        </h2>
        <p className="text-gray-200">
          {TEXT.projects.sectionBody}
        </p>
      </div>
      
      {/* Tablet Device */}
      <div ref={frameContainerRef} className="relative max-w-4xl mx-auto px-6 w-full">
        {/* Tablet + Side Buttons Stack */}
        <div className="relative mx-auto" style={{ width: layout.frameWidthPx, aspectRatio: layout.aspectRatio }}>
          {/* Side buttons behind the frame */}
          <div className="absolute left-0 -ml-1 top-1/4 -translate-y-1/2 z-[40] pointer-events-none">
            <div
              className="w-3 h-12 rounded-l-xl"
              style={{
                backgroundImage: 'linear-gradient(180deg, #9ca3af, #6b7280, #9ca3af)',
                boxShadow: 'inset 0 1px rgba(255,255,255,0.35), inset 0 -1px rgba(0,0,0,0.45)',
                opacity: 0.85,
                filter: 'saturate(0.9) contrast(0.95)'
              }}
            ></div>
          </div>
          <div className="absolute right-0 top-1/4 -translate-y-1/2 -mr-1 flex flex-col gap-4 z-[40] pointer-events-none">
            <div
              className="w-2 h-8 rounded-r-lg"
              style={{
                backgroundImage: 'linear-gradient(180deg, #9ca3af, #6b7280, #9ca3af)',
                boxShadow: 'inset 0 1px rgba(255,255,255,0.35), inset 0 -1px rgba(0,0,0,0.45)',
                opacity: 0.85,
                filter: 'saturate(0.9) contrast(0.95)'
              }}
            ></div>
            <div
              className="w-2 h-8 rounded-r-lg"
              style={{
                backgroundImage: 'linear-gradient(180deg, #9ca3af, #6b7280, #9ca3af)',
                boxShadow: 'inset 0 1px rgba(255,255,255,0.35), inset 0 -1px rgba(0,0,0,0.45)',
                opacity: 0.85,
                filter: 'saturate(0.9) contrast(0.95)'
              }}
            ></div>
          </div>

          {/* Tablet Frame */}
          <div
            className="absolute inset-0 z-[60] shadow-2xl ring-1 ring-white/10"
            style={{
              padding: layout.isPortrait ? 12 : 16,
              borderRadius: layout.isPortrait ? 28 : 40,
              backgroundColor: '#6b7280',
              backgroundImage:
                'linear-gradient(160deg, #9ca3af 0%, #6b7280 12%, #a1a1aa 26%, #4b5563 40%, #9ca3af 56%, #374151 72%, #9ca3af 88%, #6b7280 100%), repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, rgba(0,0,0,0.05) 1px, rgba(0,0,0,0.05) 3px)',
              backgroundBlendMode: 'soft-light, normal',
              boxShadow:
                'inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -1px 1px rgba(0,0,0,0.45), 0 20px 50px rgba(0,0,0,0.45)',
              border: '1px solid rgba(255,255,255,0.08)'
            }}
          >
       
          <div
            ref={screenRef}
            className={`relative z-[60] bg-white rounded-3xl overflow-hidden ${showPreview ? 'overscroll-contain scrollbar-scope' : ''}`}
            style={{ aspectRatio: layout.aspectRatio }}
            onWheelCapture={showPreview ? stopOuterScroll : undefined}
            onTouchMoveCapture={showPreview ? stopOuterScroll : undefined}
          >
            <div className="relative h-full w-full">
              {/* Status Bar */}
              <div className="absolute top-0 left-0 right-0 h-8 bg-gray-900 flex items-center justify-between px-6 z-0 pointer-events-none select-none">
                <div className="text-white text-xs">{localTime}</div>
                <div className="flex items-center gap-2 text-white/90">
                  <Signal className="w-4 h-4" />
                  <Wifi className="w-4 h-4" />
                  <PhBatteryFull size={16} weight="fill" />
                </div>
              </div>
              
              {/* Project Content */}
              <div
                className="h-full pt-8 relative z-10 pointer-events-auto"
                /* eslint-disable @typescript-eslint/no-explicit-any */
                style={{
                  // Per-project scrollbar colors
                  // Nebula: indigo → cyan, Élysée: amber → brown, Quantum: rose → red
                  // We set variables on the scope so inner scroll areas inherit them
                  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                  // @ts-ignore - CSS variables object
                  ['--scrollbar-thumb' as any]: activeProject === 0 ? '#6366f1' : activeProject === 1 ? '#f59e0b' : '#fb7185',
                  ['--scrollbar-track' as any]: 'rgba(0,0,0,0.12)'
                }}
                /* eslint-enable @typescript-eslint/no-explicit-any */
              >
              {showPreview ? (
                <>
                  {/* Preview Mode */}
                  <div className="h-full relative">
                    
                    {/* Showcase Component */}
                    <div className={`h-full ${showPreview ? 'overflow-y-auto' : ''}`}>
                      {projects[activeProject].component && (
                        activeProject === 2
                          ? React.createElement(
                              projects[activeProject].component as unknown as React.ComponentType<{
                                initialCartOpen?: boolean
                                previewScale?: number
                                ultraSmall?: boolean
                                compactList?: boolean
                              }>,
                              { initialCartOpen: false, previewScale: layout.contentScale, ultraSmall: layout.ultraSmall, compactList }
                            )
                          : React.createElement(projects[activeProject].component)
                      )}
                    </div>

                    {/* Full-width preview notice and exit button */}
                    <div className="absolute bottom-0 left-0 right-0 z-[100]">
                      <div
                        className="w-full px-3 py-2 sm:px-4 sm:py-3 md:py-5 bg-black/50 backdrop-blur-sm border-t border-white/10"
                        style={{ fontSize: layout.ultraSmall ? '11px' : undefined }}
                      >
                        <div className="max-w-3xl mx-auto text-center text-white">
                          {layout.ultraSmall ? (
                            <div className="text-sm text-white/90 font-medium">{TEXT.projects.previewBannerSmall}</div>
                          ) : (
                            <>
                              <div className="text-base sm:text-lg md:text-xl font-semibold">{TEXT.projects.previewBannerTitle}</div>
                              <div className="text-xs sm:text-sm md:text-base text-white/80 mt-1">
                                {TEXT.projects.previewBannerBody}
                              </div>
                            </>
                          )}
                          <button
                            onClick={togglePreview}
                            className="mt-3 inline-flex items-center justify-center px-4 py-2 text-xs md:text-sm rounded-md bg-white text-gray-900 hover:bg-white/90 transition-colors"
                            aria-label="Exit preview"
                          >
                            {TEXT.projects.exitPreview}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Project Info Mode */}
                  <div className="h-full relative">
                    {/* Project Background */}
                    <div className={`absolute inset-0 ${projects[activeProject].color}`}></div>
                    
                    {/* Project Image */}
                    <div className="absolute inset-0 opacity-30">
                      <img 
                        src={projects[activeProject].image} 
                        alt={projects[activeProject].title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    {/* Content */}
                    <div className="relative h-full flex flex-col items-center justify-center text-white p-8">
                      <h3 className={`${layout.ultraSmall ? 'text-2xl' : 'text-4xl md:text-5xl'} font-bold mb-3 text-center`}>
                        {projects[activeProject].title}
                      </h3>
                      <p className={`${layout.ultraSmall ? 'text-sm mb-6' : 'text-xl mb-8'} text-center max-w-xs sm:max-w-lg`}>
                        {projects[activeProject].description}
                      </p>
                      <button 
                        onClick={togglePreview}
                        className={`inline-flex items-center gap-2 ${layout.ultraSmall ? 'px-4 py-2 text-xs' : 'px-6 py-3'} bg-white text-gray-900 rounded-lg font-medium hover:bg-opacity-90 transition-all`}
                        disabled={!projects[activeProject].component}
                      >
                        {TEXT.projects.previewButton} <ExternalLink className="h-4 w-4" />
                      </button>
                    </div>
                    
                    {/* Navigation Dots */}
                    <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-2">
                      {projects.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setActiveProject(index)}
                          className={`w-3 h-3 rounded-full ${
                            index === activeProject ? 'bg-white' : 'bg-white/40'
                          }`}
                          aria-label={`Go to project ${index + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}
              </div>
            </div>
          </div>
        </div>
        </div>
        
        {/* Navigation Arrows */}
        <button 
          onClick={prevProject}
          className="absolute left-0 top-1/2 w-10 h-10 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-sm border border-white/30 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-white/30 hover:border-white/40 transition-all z-[80]"
          style={{ transform: `translate(-${arrowShiftPx}px, -50%)` }}
          aria-label="Previous project"
        >
          <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>
        <button 
          onClick={nextProject}
          className="absolute right-0 top-1/2 w-10 h-10 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-sm border border-white/30 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-white/30 hover:border-white/40 transition-all z-[80]"
          style={{ transform: `translate(${arrowShiftPx}px, -50%)` }}
          aria-label="Next project"
        >
          <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>
      </div>
      
      {/* CTA removed per request */}
    </section>
  )
}