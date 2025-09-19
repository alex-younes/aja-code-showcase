import {
  Monitor,
  Smartphone,
  Palette,
  Check
} from 'lucide-react'
import ServicesStaticRobot from '../3D/ServicesStaticRobot'
import { TEXT } from '../../constants'
import { SECTION_MIN_HEIGHT_PX, getBreakpointBand, type BreakpointBand } from '../../constants/responsive'
import { useState, useEffect } from 'react'

export default function ServicesSection() {
  const [breakpoint, setBreakpoint] = useState<BreakpointBand>('lg')
  const [windowWidth, setWindowWidth] = useState<number>(typeof window !== 'undefined' ? window.innerWidth : 1024)

  useEffect(() => {
    const update = () => {
      setBreakpoint(getBreakpointBand(window.innerWidth))
      setWindowWidth(window.innerWidth)
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  const ServiceCard = ({ 
    icon, 
    title, 
    description,
    features
  }: { 
    icon: React.ReactNode; 
    title: string; 
    description: string;
    features: string[];
  }) => {
    
    return (
    <div 
      className="group relative overflow-hidden bg-gray-900/20 backdrop-blur-md rounded-2xl border border-gray-400/40 hover:border-gray-300/60 transition-all duration-300 hover:shadow-xl hover:shadow-gray-900/50"
    >
      {/* Content */}
      <div className="p-8">
        {/* Icon */}
        <div className="mx-auto w-16 h-16 bg-gray-800/60 backdrop-blur-sm border border-gray-500/40 rounded-full flex items-center justify-center text-white mb-6 group-hover:bg-gray-700/60 group-hover:border-gray-400/50 transition-all duration-300">
          {icon}
        </div>
        
        {/* Title */}
        <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-gray-200 transition-colors duration-300 text-center">
          {title}
        </h3>
        
        {/* Description */}
        <p className="text-gray-200 text-sm leading-relaxed mb-8 text-center">
          {description}
        </p>
        
        {/* Features - always visible */}
        <div className="space-y-2 flex flex-col items-start mx-auto w-fit">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="flex items-center text-gray-200 text-sm"
            >
              <Check className="h-3 w-3 text-[#00ffff] mr-2 flex-shrink-0" />
              <span>{feature}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
    )
  }

  const minHeightPx = SECTION_MIN_HEIGHT_PX.services[breakpoint]
  return (
    <section
      id="services"
      className="relative text-gray-100 mt-28 md:mt-40"
      style={{ minHeight: `${minHeightPx}px` }}
    >
      {/* Static robot canvas scoped to Services; does NOT touch main scene */}
      <ServicesStaticRobot />
      <div className="max-w-7xl mx-auto px-8 sm:px-12 md:px-16 lg:px-28 xl:px-32 pt-28 md:pt-40 pb-12 md:pb-16">
        {/* Heading */}
        <div className="text-left mb-20 md:mb-24">
          <h3 className={`font-semibold text-gray-300 uppercase tracking-wider mb-2 ${
            windowWidth <= 340 ? 'text-2xl' : 'text-3xl md:text-3xl'
          }`}>
            {TEXT.services.heading}
          </h3>
          <h2 className={`font-bold text-white leading-tight ${
            windowWidth <= 340 ? 'text-4xl' : 'text-4xl md:text-5xl'
          }`}>
            {breakpoint === 'xxs' ? (
              <>
                {TEXT.services.titleLine1}
                <br />
                {TEXT.services.titleLine2}
              </>
            ) : (
              TEXT.services.title
            )}
          </h2>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 md:gap-12">
          <ServiceCard
            icon={<Monitor className="h-8 w-8" />}
            title={TEXT.services.cards[0].title}
            description={TEXT.services.cards[0].description}
            features={[...TEXT.services.cards[0].features]}
          />
          
          <ServiceCard
            icon={<Smartphone className="h-8 w-8" />}
            title={TEXT.services.cards[1].title}
            description={TEXT.services.cards[1].description}
            features={[...TEXT.services.cards[1].features]}
          />
          
          <ServiceCard
            icon={<Palette className="h-8 w-8" />}
            title={TEXT.services.cards[2].title}
            description={TEXT.services.cards[2].description}
            features={[...TEXT.services.cards[2].features]}
          />
        </div>
      </div>
    </section>
  )
}
