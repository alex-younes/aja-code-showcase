import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useState, useEffect } from 'react'
import phoneFlatUrl from '../../assets/phone-flat.png'
import { ABOUT_RESPONSIVE, getBreakpointBand, type BreakpointBand, SECTION_MIN_HEIGHT_PX, ABOUT_STAGE_MIN_HEIGHT_PX } from '../../constants/responsive'
import { getStageSize } from '../../utils/dom'
import { TEXT } from '../../constants'

export default function AboutSection() {
  const [breakpoint, setBreakpoint] = useState<BreakpointBand>('lg')
  const [viewportHeight, setViewportHeight] = useState(700)

  useEffect(() => {
    const updateBreakpoint = () => {
      const newBreakpoint = getBreakpointBand(getStageSize().width)
      const newHeight = window.innerHeight
      setBreakpoint(newBreakpoint)
      setViewportHeight(newHeight)
    }

    // Set initial values immediately
    updateBreakpoint()
    window.addEventListener('resize', updateBreakpoint)
    return () => window.removeEventListener('resize', updateBreakpoint)
  }, [])

  const responsiveConfig = ABOUT_RESPONSIVE
  const marginRight = responsiveConfig.marginRight[breakpoint]
  const maxWidth = responsiveConfig.maxWidth[breakpoint]
  const titleScale = responsiveConfig.titleFontScale[breakpoint]
  const bodyScale = responsiveConfig.bodyFontScale[breakpoint]
  const sublineScale = responsiveConfig.sublineFontScale[breakpoint]
  const spacing = responsiveConfig.spacing[breakpoint]
  
  // Use small layout for small widths, separate tall layout for height ≥1410px
  const isSmall = breakpoint === 'xxs' || breakpoint === 'xs' || breakpoint === 'sx'
  const isTallHeight = viewportHeight >= 1410
  const useSmallLayout = isSmall && !isTallHeight
  const useTallLayout = isTallHeight
  
  // Production: remove verbose layout logs

  const minHeightPx = SECTION_MIN_HEIGHT_PX.about[breakpoint]
  return (
    <section
      id="about"
      className={useTallLayout
        ? "flex items-center justify-center relative overflow-hidden px-8 z-40"
        : useSmallLayout
          ? "flex flex-col justify-between relative overflow-hidden px-4 sm:px-5 mt-2 z-40"
          : "flex items-center justify-end relative overflow-hidden px-3 sm:px-5 md:px-8 lg:px-12 xl:px-16 mt-4 sm:mt-6 md:mt-10 lg:mt-12"}
      style={{ minHeight: `${minHeightPx}px` }}
    >
      {useTallLayout ? (
        // Tall layout (height ≥ 1410px): Large centered card
        <motion.div id="about-card"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-20%" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="group flex flex-col justify-center items-center duration-500 relative rounded-2xl p-8 sm:p-12 bg-gray-900/30 backdrop-blur-md border border-gray-400/40 shadow-xl shadow-gray-900/40 text-center"
          style={{
            maxWidth: '56rem',
            width: '90%'
          }}
        >
          {/* Decorative background element */}
          <div className="absolute -bottom-8 -right-8 w-1/3 h-1/3 rounded-xl flex items-center justify-center opacity-80">
            <img
              src={phoneFlatUrl}
              alt="Phone illustration"
              className="w-full h-full max-w-72 max-h-72 object-contain group-hover:scale-105 transition-transform duration-500"
            />
          </div>

          {/* Header */}
          <h2
            className="font-bold text-white mb-6"
            style={{
              fontSize: `${8 * titleScale}rem`,
              lineHeight: '1.1'
            }}
          >
            {TEXT.about.title}
          </h2>

          {/* Main content */}
          <div className="flex-1 mb-8">
            <p
              className="text-gray-200 leading-relaxed mb-8"
              style={{
                fontSize: `${1.6 * bodyScale}rem`
              }}
            >
              {TEXT.about.bodyPrefix}
              <span className="font-semibold text-white">{TEXT.about.bodyHighlight}</span>
              {TEXT.about.bodySuffix}
            </p>

            <p
              className="text-gray-300 italic"
              style={{
                fontSize: `${1.4 * sublineScale}rem`
              }}
            >
              {TEXT.about.subline}
            </p>
          </div>

          {/* Action button */}
          <button onClick={() => { window.open('/learn-more', '_blank', 'noopener,noreferrer') }} className="group/btn hover:bg-gray-700/50 bg-gray-800/50 text-white backdrop-blur-sm border border-gray-400/40 hover:border-gray-300/60 rounded-xl transition-all duration-300 flex items-center gap-4 px-8 py-4 text-xl">
            <span>{TEXT.about.cta}</span>
            <ArrowRight className="w-6 h-6 group-hover/btn:translate-x-1 transition-transform duration-300" />
          </button>
        </motion.div>
      ) : useSmallLayout ? (
        // Small layout: top space for robot, card-like text block at bottom, card above robot
        <div className="flex-1 w-full flex flex-col">
          {/* Reserve a comfortable stage for the robot above the text (slightly smaller) */}
          <div className="w-full" style={{ minHeight: `${ABOUT_STAGE_MIN_HEIGHT_PX[breakpoint]}px` }} />

          {/* Card-like text block (elevated above the robot) */}
          <div className="mt-auto w-full px-3 pb-14">
            <div id="about-card" className="relative z-50 max-w-[28rem] mx-auto rounded-xl border border-gray-400/40 bg-gray-900/30 backdrop-blur-md shadow-lg shadow-gray-900/30 p-4 text-center">
              <h2
                className="font-bold text-white mb-3"
                style={{ fontSize: `${5.0 * titleScale}rem`, lineHeight: 1.1 }}
              >
                {TEXT.about.title}
              </h2>
              <p
                className="text-gray-200 leading-relaxed mb-3"
                style={{ fontSize: `${1.12 * bodyScale}rem` }}
              >
                {TEXT.about.bodyPrefix}
                <span className="font-semibold text-white">{TEXT.about.bodyHighlight}</span>
                {TEXT.about.bodySuffix}
              </p>
              <p
                className="text-gray-300 italic mb-4"
                style={{ fontSize: `${1.12 * sublineScale}rem` }}
              >
                {TEXT.about.subline}
              </p>
              <div className="flex justify-center">
                <button onClick={() => { window.open('/learn-more', '_blank', 'noopener,noreferrer') }} className="group/btn hover:bg-gray-700/50 bg-gray-800/50 text-white backdrop-blur-sm border border-gray-400/40 hover:border-gray-300/60 rounded-xl transition-all duration-300 flex items-center gap-2 hover:gap-3 px-6 py-2 text-base">
                  <span>{TEXT.about.cta}</span>
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform duration-300" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Desktop/tablet layout: original in-flow card
        <motion.div id="about-card"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-20%" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="group flex flex-col justify-start items-start duration-500 relative rounded-xl p-3 sm:p-5 md:p-8 bg-gray-900/20 backdrop-blur-md border border-gray-400/40 shadow-gray-900/30"
          style={{
            marginRight: marginRight,
            maxWidth: maxWidth,
            height: breakpoint === 'sm' ? '24rem' : '26rem',
            minHeight: breakpoint === 'sm' ? '24rem' : '26rem'
          }}
        >
          {/* Decorative background element - always visible, responsive sizing */}
          <div
            className="absolute duration-700 group-hover:-translate-y-2 group-hover:-translate-x-2 -bottom-4 sm:-bottom-6 md:-bottom-8 -right-6 sm:-right-8 md:-right-12 w-1/2 h-1/2 rounded-xl flex items-center justify-center"
          >
            <img
              src={phoneFlatUrl}
              alt="Phone illustration"
              className="w-32 sm:w-40 md:w-56 lg:w-64 h-32 sm:h-40 md:h-56 lg:h-64 object-contain group-hover:scale-105 transition-transform duration-500"
            />
          </div>

          {/* Header */}
          <div className={spacing.title}>
            <h2
              className="font-bold text-white"
              style={{
                fontSize: `${6 * titleScale}rem`,
                lineHeight: '1.1'
              }}
            >
              {TEXT.about.title}
            </h2>
          </div>

          {/* Main content */}
          <div className={`flex-1 ${spacing.content}`}>
            <p
              className="text-gray-200 leading-relaxed mb-6 sm:mb-8"
              style={{
                fontSize: `${1.25 * bodyScale}rem`
              }}
            >
              {TEXT.about.bodyPrefix}
              <span className="font-semibold text-white">{TEXT.about.bodyHighlight}</span>
              {TEXT.about.bodySuffix}
            </p>

            <p
              className="text-gray-300 italic"
              style={{
                fontSize: `${1.25 * sublineScale}rem`
              }}
            >
              {TEXT.about.subline}
            </p>
          </div>

          {/* Action button */}
          <button onClick={() => { window.open('/learn-more', '_blank', 'noopener,noreferrer') }} className={`group/btn hover:bg-gray-700/50 bg-gray-800/50 text-white backdrop-blur-sm border border-gray-400/40 hover:border-gray-300/60 rounded-xl transition-all duration-300 flex items-center gap-2 sm:gap-3 hover:gap-3 sm:hover:gap-4 ${spacing.tagline} p-2 sm:p-3 px-6 sm:px-8 text-base sm:text-lg`}>
            <span>{TEXT.about.cta}</span>
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover/btn:translate-x-1 transition-transform duration-300" />
          </button>
        </motion.div>
      )}
    </section>
  )
}