import { ArrowRight } from 'lucide-react'
import { TEXT } from '../../constants'
import { SECTION_MIN_HEIGHT_PX, getBreakpointBand } from '../../constants/responsive'

export default function ServicesTwoSection() {
  const band = typeof window !== 'undefined' ? getBreakpointBand(window.innerWidth) : 'lg'
  const minHeightPx = SECTION_MIN_HEIGHT_PX.servicesTwo[band]
  return (
    <section
      id="services-two"
      className="flex items-center justify-center relative mt-12 md:mt-16 px-8 md:px-16"
      style={{ minHeight: `${minHeightPx}px` }}
    >
      <div className="w-full max-w-[1200px] h-[22rem] md:h-[26rem] bg-gray-900/20 backdrop-blur-md rounded-2xl border border-gray-400/40 shadow-lg hover:shadow-xl hover:shadow-gray-900/50 flex items-center p-10 md:p-16">
        {/* Left side intentionally empty for future interactive hub */}
        <div className="flex-1" />

        {/* Right-aligned placement, left-aligned text */}
        <div className="w-full md:w-[46%] max-w-[520px] ml-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">{TEXT.servicesTwo.title}</h2>
          <p className="text-gray-200 md:text-lg">
            {TEXT.servicesTwo.body}
          </p>
          <div className="mt-8 flex">
            <button className="group/btn hover:bg-gray-700/50 bg-gray-800/50 text-white backdrop-blur-sm border border-gray-400/40 hover:border-gray-300/50 rounded-xl py-3 px-8 transition-all duration-300 inline-flex items-center gap-3 hover:gap-4 text-lg">
              <span>{TEXT.servicesTwo.cta}</span>
              <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform duration-300" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
