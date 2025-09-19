import { Mail, Phone, ArrowUpRight } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigation } from '../../store/navigation'
import { TEXT } from '../../constants'
import { navigateToSection } from '../../utils'

export default function FooterSection() {
  const { setSidebarOpen } = useNavigation()
  type NavItem = { name: string; href: string }
  const navItems = TEXT.navigation.items as ReadonlyArray<NavItem>

  // Mirror navbar: remove HOME, rename PROJECTS -> SNEEK PEAK, CONTACT -> CONTACTS
  const footerLinks = useMemo(() => (
    navItems
      .filter(item => item.name !== 'HOME')
      .map(item => ({
        href: item.href,
        label:
          item.name === 'PROJECTS' ? 'Sneek peak'
          : item.name === 'CONTACT' ? 'Contacts'
          : item.name === 'ABOUT US' ? 'About us'
          : item.name === 'SERVICES' ? 'Services'
          : item.name
      }))
  ), [navItems])

  const handleNavClick = (href: string) => {
    setSidebarOpen(false)
    navigateToSection(href)
  }
  return (
    <section id="footer" className="relative bg-white text-black mt-16 md:mt-24">
      <div className="max-w-7xl mx-auto px-8 sm:px-12 md:px-16 lg:px-28 xl:px-32 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="text-2xl sm:text-3xl font-bold tracking-tight">{TEXT.shared.brandName}</div>
            <p className="mt-3 text-gray-600 max-w-md">
              {TEXT.footer.tagline}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold">{TEXT.footer.quickLinksTitle}</h4>
            <ul className="mt-4 space-y-2 text-gray-700">
              {footerLinks.map(link => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="hover:underline"
                    onClick={(e) => { e.preventDefault(); handleNavClick(link.href) }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold">{TEXT.footer.contactTitle}</h4>
            <div className="mt-4 flex flex-col xs:flex-row items-start xs:items-center gap-2 xs:gap-6 text-gray-700">
              <a href={`mailto:aja-lb@outlook.com`} className="inline-flex items-center gap-2 hover:underline">
                <Mail className="h-4 w-4" /> aja-lb@outlook.com
              </a>
              <div className="hidden xs:block h-4 w-px bg-black/10" aria-hidden></div>
              <a
                href={`https://wa.me/${TEXT.contact.whatsappNumber.replace(/[^\d]/g, '')}`}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-2 hover:underline"
              >
                <Phone className="h-4 w-4" /> {TEXT.contact.whatsappNumber}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-black/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-600">
          <div>© {new Date().getFullYear()} {TEXT.footer.copyrightSuffix}</div>
          <a href="#home" className="inline-flex items-center gap-1 hover:underline" onClick={(e) => { e.preventDefault(); handleNavClick('#home') }}>
            {TEXT.footer.backToTop} <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  )
}


