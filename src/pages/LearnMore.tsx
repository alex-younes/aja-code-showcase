import { useState, useEffect } from 'react'
import pcPhoto2 from '../assets/pc-photo2.png'
import pcPhoto from '../assets/pc-photo.avif'
import { motion, AnimatePresence } from 'framer-motion'
import ContactModal from '../components/ContactModal'
import { 
  Rocket, 
  CheckCircle, 
  Lightbulb, 
  Building2,
  ChevronDown,
  Code,
  Globe,
  Users,
  Zap,
  Clock,
  MessageSquare,
  ArrowRight
} from 'lucide-react'

// Fade-in animation for sections
const FadeIn = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.7, ease: "easeOut", delay }}
  >
    {children}
  </motion.div>
)

// FAQ Accordion Item with clean design
const FaqItem = ({ question, answer }: { question: string, answer: string }) => {
  const [isOpen, setIsOpen] = useState(false)
  
  return (
    <div className="border-b border-gray-200/20">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center py-5 text-left"
      >
        <span className="text-lg font-medium text-white">{question}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className="w-5 h-5 text-cyan-400" />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-gray-300 leading-relaxed pr-6">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Feature card with icon
const FeatureCard = ({ icon, title, children }: { icon: React.ReactNode, title: string, children: React.ReactNode }) => (
  <div className="bg-gray-900/20 backdrop-blur-md rounded-xl p-6 border border-gray-400/40 hover:border-gray-300/60 transition-all duration-300 h-full">
    <div className="bg-gray-800/50 w-12 h-12 rounded-lg flex items-center justify-center mb-4 border border-gray-500/40">
      {icon}
    </div>
    <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
    <p className="text-gray-300 leading-relaxed">{children}</p>
  </div>
)

// Industry pill component
const IndustryPill = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-gray-900/20 backdrop-blur-md border border-gray-400/40 rounded-full px-5 py-2 text-white font-medium hover:bg-gray-800/30 transition-all duration-300">
    {children}
  </div>
)

export default function LearnMore() {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false)

  // Enable normal scrolling
  useEffect(() => {
    const htmlEl: HTMLElement = document.documentElement
    const prevHtmlOverflow: string = htmlEl.style.overflow
    const prevHtmlOverscroll: string = (htmlEl.style as CSSStyleDeclaration & { overscrollBehavior?: string }).overscrollBehavior || ''
    const prevHtmlHeight: string = htmlEl.style.height
    const prevBodyOverflow: string = document.body.style.overflow
    const prevBodyOverscroll: string = (document.body.style as CSSStyleDeclaration & { overscrollBehavior?: string }).overscrollBehavior || ''
    const prevBodyHeight: string = document.body.style.height

    htmlEl.style.overflow = 'auto'
    ;(htmlEl.style as CSSStyleDeclaration & { overscrollBehavior?: string }).overscrollBehavior = 'auto'
    htmlEl.style.height = 'auto'
    document.body.style.overflow = 'auto'
    ;(document.body.style as CSSStyleDeclaration & { overscrollBehavior?: string }).overscrollBehavior = 'auto'
    document.body.style.height = 'auto'
    
    return () => {
      htmlEl.style.overflow = prevHtmlOverflow || ''
      ;(htmlEl.style as CSSStyleDeclaration & { overscrollBehavior?: string }).overscrollBehavior = prevHtmlOverscroll || ''
      htmlEl.style.height = prevHtmlHeight || ''
      document.body.style.overflow = prevBodyOverflow || ''
      ;(document.body.style as CSSStyleDeclaration & { overscrollBehavior?: string }).overscrollBehavior = prevBodyOverscroll || ''
      document.body.style.height = prevBodyHeight || ''
    }
  }, [])

  // Ensure native scrollbar is visible by overriding global hides using a class
  useEffect(() => {
    document.documentElement.classList.add('learnmore-scrollbar')
    return () => {
      document.documentElement.classList.remove('learnmore-scrollbar')
    }
  }, [])

  return (
    <div className="bg-[#313131] text-white min-h-screen">
      {/* Hero section with faded image background */}
      <section className="relative overflow-hidden">
        {/* Background image with overlay */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-[#313131]/95 via-[#313131]/80 to-[#313131]/70 z-10"></div>
          <img 
            src={pcPhoto2} 
            alt="Software development" 
            className="w-full h-full object-cover opacity-15"
          />
        </div>
        
        <div className="relative z-10 max-w-6xl mx-auto px-6 pt-32 pb-24">
          <FadeIn>
            <h1 className="text-5xl sm:text-6xl font-bold mb-6">
              Learn More About AJA
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl leading-relaxed mb-8">
              At AJA, we are a remote-first software studio based in Lebanon with a global outlook. We specialize in crafting custom software solutions, mobile apps, and web platforms that transform ideas into digital realities.
            </p>
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center gap-2 bg-gray-900/20 backdrop-blur-md border border-gray-400/40 rounded-full px-4 py-2">
                <Code className="w-5 h-5 text-white" />
                <span>Custom Software</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-900/20 backdrop-blur-md border border-gray-400/40 rounded-full px-4 py-2">
                <Globe className="w-5 h-5 text-white" />
                <span>Global Reach</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-900/20 backdrop-blur-md border border-gray-400/40 rounded-full px-4 py-2">
                <Users className="w-5 h-5 text-white" />
                <span>Client-Focused</span>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
      
      {/* Process section with white background */}
      <section className="bg-white text-[#313131] py-24">
        <div className="max-w-6xl mx-auto px-6">
          <FadeIn>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-1 w-16 bg-gray-800 rounded-full"></div>
              <h2 className="text-lg font-semibold text-gray-700">OUR PROCESS</h2>
            </div>
            <h2 className="text-4xl font-bold mb-12">How We Bring Your Vision to Life</h2>
          </FadeIn>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FadeIn delay={0.1}>
              <div className="relative p-6 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 shadow-sm border border-gray-200">
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  1
                </div>
                <h3 className="text-xl font-bold mb-3 mt-4">Discovery & Consultation</h3>
                <p className="text-gray-600 leading-relaxed">
                  We listen carefully to your needs and challenges, ensuring we understand your business goals before proposing solutions.
                </p>
              </div>
            </FadeIn>
            
            <FadeIn delay={0.2}>
              <div className="relative p-6 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 shadow-sm border border-gray-200">
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  2
                </div>
                <h3 className="text-xl font-bold mb-3 mt-4">Design & Planning</h3>
                <p className="text-gray-600 leading-relaxed">
                  We create wireframes, prototypes, and solution architecture that serve as the blueprint for your software solution.
                </p>
              </div>
            </FadeIn>
            
            <FadeIn delay={0.3}>
              <div className="relative p-6 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 shadow-sm border border-gray-200">
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  3
                </div>
                <h3 className="text-xl font-bold mb-3 mt-4">Development</h3>
                <p className="text-gray-600 leading-relaxed">
                  Our team codes with agile, modern technologies, building your solution with clean, maintainable code.
                </p>
              </div>
            </FadeIn>
            
            <FadeIn delay={0.4}>
              <div className="relative p-6 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 shadow-sm border border-gray-200">
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  4
                </div>
                <h3 className="text-xl font-bold mb-3 mt-4">Testing & Quality Assurance</h3>
                <p className="text-gray-600 leading-relaxed">
                  We rigorously test for performance, security, and usability to ensure your software is reliable and robust.
                </p>
              </div>
            </FadeIn>
            
            <FadeIn delay={0.5}>
              <div className="relative p-6 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 shadow-sm border border-gray-200">
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  5
                </div>
                <h3 className="text-xl font-bold mb-3 mt-4">Launch & Support</h3>
                <p className="text-gray-600 leading-relaxed">
                  We handle deployment and provide ongoing updates and maintenance to keep your software running smoothly.
                </p>
              </div>
            </FadeIn>
            
            <FadeIn delay={0.6}>
              <div className="relative p-6 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 shadow-sm border border-gray-200">
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  6
                </div>
                <h3 className="text-xl font-bold mb-3 mt-4">Review & Optimization</h3>
                <p className="text-gray-600 leading-relaxed">
                  We continuously review performance metrics and user feedback to optimize and improve your software over time.
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>
      
      {/* What Makes Us Different */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#313131] to-[#262626] z-0"></div>
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <FadeIn>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-1 w-16 bg-gray-400 rounded-full"></div>
              <h2 className="text-lg font-semibold text-gray-300">WHAT MAKES US DIFFERENT</h2>
            </div>
            <h2 className="text-4xl font-bold mb-16 text-white">Our Approach to Software</h2>
          </FadeIn>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FadeIn delay={0.1}>
              <FeatureCard 
                icon={<Building2 className="w-6 h-6 text-white" />} 
                title="Tailor-Made Solutions"
              >
                We don't believe in "one-size-fits-all" solutions. We build custom software designed specifically around your business needs and goals.
              </FeatureCard>
            </FadeIn>
            
            <FadeIn delay={0.2}>
              <FeatureCard 
                icon={<Rocket className="w-6 h-6 text-white" />} 
                title="Modern & Scalable Tech"
              >
                We use modern, scalable technologies like React, Node.js, Python, .NET, AWS, and more to ensure your software can grow with your business.
              </FeatureCard>
            </FadeIn>
            
            <FadeIn delay={0.3}>
              <FeatureCard 
                icon={<Globe className="w-6 h-6 text-white" />} 
                title="Remote-First & Flexible"
              >
                As a remote-first team, we're globally accessible and can adapt to your needs regardless of location or time zone.
              </FeatureCard>
            </FadeIn>
            
            <FadeIn delay={0.4}>
              <FeatureCard 
                icon={<Users className="w-6 h-6 text-white" />} 
                title="Long-Term Partnerships"
              >
                We focus on building lasting relationships, not just short-term projects. Your success is our success.
              </FeatureCard>
            </FadeIn>
          </div>
          
          <FadeIn delay={0.5}>
            <div className="mt-16 text-center">
              <p className="text-xl text-white font-semibold italic">
                "Your vision comes first, our expertise brings it to life."
              </p>
            </div>
          </FadeIn>
        </div>
      </section>
      
      {/* Industries section with alternating background */}
      <section className="bg-gradient-to-br from-cyan-900 to-blue-900 py-24">
        <div className="max-w-6xl mx-auto px-6">
          <FadeIn>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-1 w-16 bg-gray-400 rounded-full"></div>
              <h2 className="text-lg font-semibold text-gray-300">INDUSTRIES WE SERVE</h2>
            </div>
            <h2 className="text-4xl font-bold mb-12 text-white">Who We Work With</h2>
          </FadeIn>
          
          <div className="flex flex-wrap gap-4 justify-center mb-12">
            <FadeIn delay={0.1}><IndustryPill>Startups & Entrepreneurs</IndustryPill></FadeIn>
            <FadeIn delay={0.2}><IndustryPill>E-commerce & Retail</IndustryPill></FadeIn>
            <FadeIn delay={0.3}><IndustryPill>Healthcare & Wellness</IndustryPill></FadeIn>
            <FadeIn delay={0.4}><IndustryPill>Fintech & Finance</IndustryPill></FadeIn>
            <FadeIn delay={0.5}><IndustryPill>Hospitality & Food</IndustryPill></FadeIn>
          </div>
          
          <FadeIn delay={0.6}>
            <div className="bg-gray-900/30 backdrop-blur-md rounded-xl p-8 border border-gray-400/40">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-4">Industry Expertise</h3>
                  <p className="text-gray-300 leading-relaxed mb-6">
                    Each project is different, but our mission is always the same: simplify complexity with intuitive software that solves real business problems.
                  </p>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-white flex-shrink-0 mt-1" />
                      <span>Launching MVPs and innovative platforms for startups</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-white flex-shrink-0 mt-1" />
                      <span>Building online stores and digital shopping experiences</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-white flex-shrink-0 mt-1" />
                      <span>Creating secure platforms for healthcare providers</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-white flex-shrink-0 mt-1" />
                      <span>Developing safe, efficient financial applications</span>
                    </li>
                  </ul>
                </div>
                <div className="relative">
                  <img 
                    src={pcPhoto} 
                    alt="Software development" 
                    className="rounded-lg w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
      
      {/* Why Choose Us */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <FadeIn>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-1 w-16 bg-gray-400 rounded-full"></div>
              <h2 className="text-lg font-semibold text-gray-300">WHY CHOOSE AJA</h2>
            </div>
            <h2 className="text-4xl font-bold mb-16 text-white">Benefits of Working With Us</h2>
          </FadeIn>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FadeIn delay={0.1}>
              <div className="bg-gray-900/20 backdrop-blur-md rounded-xl p-6 border border-gray-400/40 text-center">
                <div className="mx-auto bg-gray-800/50 w-16 h-16 rounded-full flex items-center justify-center mb-6 border border-gray-500/40">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">Scalable Solutions</h3>
                <p className="text-gray-300">
                  We deliver solutions built for the future that can grow with your business.
                </p>
              </div>
            </FadeIn>
            
            <FadeIn delay={0.2}>
              <div className="bg-gray-900/20 backdrop-blur-md rounded-xl p-6 border border-gray-400/40 text-center">
                <div className="mx-auto bg-gray-800/50 w-16 h-16 rounded-full flex items-center justify-center mb-6 border border-gray-500/40">
                  <Clock className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">Continuous Support</h3>
                <p className="text-gray-300">
                  We're with you long after launch with updates and maintenance.
                </p>
              </div>
            </FadeIn>
            
            <FadeIn delay={0.3}>
              <div className="bg-gray-900/20 backdrop-blur-md rounded-xl p-6 border border-gray-400/40 text-center">
                <div className="mx-auto bg-gray-800/50 w-16 h-16 rounded-full flex items-center justify-center mb-6 border border-gray-500/40">
                  <MessageSquare className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">Clear Communication</h3>
                <p className="text-gray-300">
                  We work transparently and keep you informed at every step.
                </p>
              </div>
            </FadeIn>
            
            <FadeIn delay={0.4}>
              <div className="bg-gray-900/20 backdrop-blur-md rounded-xl p-6 border border-gray-400/40 text-center">
                <div className="mx-auto bg-gray-800/50 w-16 h-16 rounded-full flex items-center justify-center mb-6 border border-gray-500/40">
                  <Lightbulb className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">Cost-Effective</h3>
                <p className="text-gray-300">
                  Premium service without the premium price tag.
                </p>
              </div>
            </FadeIn>
          </div>
          
          <FadeIn delay={0.5}>
            <div className="mt-16 text-center">
              <p className="text-xl text-white font-semibold">
                With AJA, you're not just getting software — you're gaining a technology partner.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>
      
      {/* FAQ Section */}
      <section className="bg-gradient-to-br from-cyan-900 to-blue-900 py-24">
        <div className="max-w-4xl mx-auto px-6">
          <FadeIn>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-1 w-16 bg-gray-400 rounded-full"></div>
              <h2 className="text-lg font-semibold text-gray-300">FAQ</h2>
            </div>
            <h2 className="text-4xl font-bold mb-12 text-white">Frequently Asked Questions</h2>
          </FadeIn>
          
          <div className="bg-gray-900/30 backdrop-blur-md rounded-xl border border-gray-400/40 p-6">
            <FaqItem 
              question="Do you only work in Lebanon?"
              answer="No. While our core team operates from Lebanon, we are a remote-first company. We collaborate with clients globally and adapt easily to different time zones."
            />
            <FaqItem 
              question="How much does a project cost?"
              answer="Each project is unique. After a short consultation, we provide a custom quote based on scope, timeline, and required features. We keep pricing transparent and flexible."
            />
            <FaqItem 
              question="What technologies do you use?"
              answer="We work with modern and secure tools like React, Angular, Node.js, .NET, Python, AWS, and Azure — ensuring your software is built for performance and scalability."
            />
            <FaqItem 
              question="How long does it take to build a project?"
              answer="Small projects (like a landing page or MVP) can take a few weeks, while larger platforms may take several months. Our agile process ensures progress is visible at every step."
            />
            <FaqItem 
              question="Do you provide support after launch?"
              answer="Absolutely. We don't just deliver and disappear. We offer maintenance, updates, and ongoing support to keep your software running smoothly."
            />
            <FaqItem 
              question="How can I start working with AJA?"
              answer="It's simple, reach out through our Contact Form, Email, or WhatsApp. We'll reply within 24 hours and schedule a free consultation to discuss your project."
            />
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <FadeIn>
            <h2 className="text-4xl font-bold mb-6 text-white">Ready to Build Something Amazing?</h2>
            <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
              Let's transform your ideas into reality. Reach out today to start the conversation.
            </p>
            <button 
              onClick={() => setIsContactModalOpen(true)}
              className="group/btn hover:bg-gray-700/50 bg-gray-800/50 text-white backdrop-blur-sm border border-gray-400/40 hover:border-gray-300/60 rounded-xl transition-all duration-300 flex items-center gap-4 px-8 py-4 text-xl mx-auto w-fit"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-6 h-6 group-hover/btn:translate-x-1 transition-transform duration-300" />
            </button>
          </FadeIn>
        </div>
      </section>

      {/* Contact Modal */}
      <ContactModal 
        isOpen={isContactModalOpen} 
        onClose={() => setIsContactModalOpen(false)} 
      />

      {/* Force native window scrollbar to be visible on this page */}
      <style>{`
        html.learnmore-scrollbar, html.learnmore-scrollbar body {
          overflow: auto !important;
          overscroll-behavior: auto !important;
          scrollbar-width: thin !important; /* Firefox override */
          scrollbar-color: #3B82F6 #374151 !important; /* thumb blue, track gray */
        }
        html.learnmore-scrollbar::-webkit-scrollbar,
        html.learnmore-scrollbar body::-webkit-scrollbar {
          display: block !important; /* override global * hide */
          width: 8px;
          height: 8px;
        }
        html.learnmore-scrollbar::-webkit-scrollbar-thumb,
        html.learnmore-scrollbar body::-webkit-scrollbar-thumb {
          background: #3B82F6; /* blue thumb */
          border-radius: 4px;
        }
        html.learnmore-scrollbar::-webkit-scrollbar-track,
        html.learnmore-scrollbar body::-webkit-scrollbar-track {
          background: #374151; /* gray track */
        }
      `}</style>
    </div>
  )
}