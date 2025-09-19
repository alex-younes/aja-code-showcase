import { useState, useEffect } from 'react'
import LoadingScreen from './components/LoadingScreen'
import Navigation from './components/layout/Navigation'
import VirtualScroll from './components/layout/VirtualScroll'
import HomeSection from './components/sections/HomeSection'
import AboutSection from './components/sections/AboutSection'
import ServicesSection from './components/sections/ServicesSection'
import ProjectsSection from './components/sections/ProjectsSection'
import ContactSection from './components/sections/ContactSection'
import WavesSection from './components/sections/WavesSection'
import ScrollRobot from './components/3D/ScrollRobot'
import FooterSection from './components/sections/FooterSection'
import { WavesBackground } from './components/background'
 
import './index.css'

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [isTallScreen, setIsTallScreen] = useState(false)

  // Track screen height to hide main robot on tall screens (1410px+)
  useEffect(() => {
    const checkHeight = () => {
      setIsTallScreen(window.innerHeight >= 1410)
    }
    checkHeight()
    window.addEventListener('resize', checkHeight)
    return () => window.removeEventListener('resize', checkHeight)
  }, [])

  // Virtual scroll content (sections only). Robot moves to a fixed StageLayer.
  const ScrollableContent = (
    <div className="min-h-screen">
      <main>
        <HomeSection />
        <AboutSection />
        <WavesSection />
        <ServicesSection />
        <div className="mt-16 md:mt-24" />
        <ProjectsSection />
        <ContactSection />
        <FooterSection />
      </main>
    </div>
  )

  return (
    <>
      {isLoading && (
        <LoadingScreen onComplete={() => setIsLoading(false)} />
      )}

      {/* Global waves background behind everything */}
      <WavesBackground />
      {/* Navigation stays outside virtual scroll - truly fixed */}
      {!isLoading && <Navigation />}
      
      {/* StageLayer: fixed, above content by default (z-40), pointer-events managed inside */}
      {/* Hide main robot on tall screens (1410px+) to avoid FPS drop */}
      {!isTallScreen && (
        <div id="robot-stage" className="fixed inset-0 pointer-events-none" style={{ zIndex: 40 }}>
          <ScrollRobot />
        </div>
      )}

      {/* Only the main content uses virtual scroll (below robot by default, z-30) */}
      <VirtualScroll enabled>
        {ScrollableContent}
      </VirtualScroll>

      {/* AboveLayer removed */}
    </>
  )
}

export default App