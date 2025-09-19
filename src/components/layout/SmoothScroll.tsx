import { useEffect, type ReactNode } from 'react'

interface SmoothScrollProps {
  children: ReactNode
}

export default function SmoothScroll({ children }: SmoothScrollProps) {
  useEffect(() => {
    // Enhanced smooth scrolling behavior
    const handleSmoothScroll = (e: Event) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'A' && target.getAttribute('href')?.startsWith('#')) {
        e.preventDefault()
        const id = target.getAttribute('href')?.slice(1)
        const element = document.getElementById(id || '')
        if (element) {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          })
        }
      }
    }

    // CSS smooth scrolling
    document.documentElement.style.scrollBehavior = 'smooth'
    document.addEventListener('click', handleSmoothScroll)

    return () => {
      document.removeEventListener('click', handleSmoothScroll)
      document.documentElement.style.scrollBehavior = 'auto'
    }
  }, [])

  return <div className="smooth-scroll-wrapper">{children}</div>
}
