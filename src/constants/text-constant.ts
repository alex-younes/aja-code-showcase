export const TEXT = {
  shared: {
    brandName: 'AJA',
    tagline: 'Custom software for every need, crafted fast and built to last.'
  },
  navigation: {
    items: [
      { name: 'HOME', href: '#home' },
      { name: 'ABOUT US', href: '#about' },
      { name: 'SERVICES', href: '#services' },
      { name: 'PROJECTS', href: '#projects' },
      { name: 'CONTACT', href: '#contact' }
    ],
    newsletterTitleShort: '',
    newsletterTitleLong: ''
  },
  home: {
    title: 'AJA',
    subtitle: 'Custom software for every need, crafted fast and built to last.',
    scrollPrompt: 'Scroll to explore'
  },
  about: {
    title: 'About AJA',
    bodyPrefix: 'We craft ',
    bodyHighlight: 'custom software solutions',
    bodySuffix: ' that transform ideas into reality. From concept to deployment, we make the complex simple and turn bold ideas into applications that work beautifully.',
    subline: 'Your vision, our expertise.',
    cta: 'Learn More'
  },
  waves: {
    headline: 'YOUR VISION. OUR CRAFT.',
    headlineLine1: 'YOUR VISION.',
    headlineLine2: 'OUR CRAFT.'
  },
  services: {
    heading: 'Our Services',
    title: 'What We Do Best',
    titleLine1: 'What We Do',
    titleLine2: 'Best',
    cards: [
      {
        title: 'Custom Software',
        description: 'Custom software solutions designed to streamline your business operations and boost productivity',
        features: ['Custom solutions', 'Web platforms', 'Database design', 'System integration']
      },
      {
        title: 'Mobile & Web Apps',
        description: 'High-performance applications that deliver seamless experiences across all platforms and devices',
        features: ['iOS & Android apps', 'Web applications', 'E-commerce platforms', 'Progressive web apps']
      },
      {
        title: 'UI/UX Design',
        description: 'Beautiful, intuitive designs that engage users and drive meaningful business results',
        features: ['Interface design', 'User experience', 'Brand identity', 'Prototyping']
      }
    ] as const
  },
  projects: {
    sectionKicker: 'Sneak Peek',
    sectionTitle: 'What we build for you',
    sectionBody: 'A quick look at interactive products we craft: analytics dashboards, premium restaurant menus, and modern retail experiences.',
    previewButton: 'Take a Sneak Peek',
    previewBannerSmall: 'Preview mode – mock data',
    previewBannerTitle: 'This is just a preview',
    previewBannerBody: 'You are viewing a simplified interactive preview of this project. Some features, data, and interactions are mocked or partially implemented for preview purposes.',
    exitPreview: 'Exit Preview'
  },
  contact: {
    headerTitle: 'Get in touch',
    headerBody: "Ready to bring your ideas to life? We'd love to hear about your project and help you build something amazing.",
    phoneTitle: 'Phone',
    phoneSubtitle: 'Quick conversation',
    phonePrimaryLabel: 'Primary',
    phonePrimaryNumber: '+961 76 387 549',
    whatsappLabel: 'WhatsApp',
    whatsappNumber: '+961 76 387 549',
    availabilityLabel: 'Available',
    availabilityHours: 'Mon–Fri · 9:00–18:00 (UTC)',
    locationTitle: 'Location',
    locationSubtitle: 'Global presence',
    locationBodyTitle: 'Remote-first company',
    locationBody: 'We work with clients worldwide, bringing your vision to life no matter where you are.',
    formTitle: 'Send us a message',
    formSubtitle: "We'll get back to you within 24 hours",
    nameLabel: 'Name',
    namePlaceholder: 'Your full name',
    emailLabel: 'Email',
    emailPlaceholder: 'your.email@example.com',
    subjectLabel: 'Subject',
    subjectPlaceholder: "What's this about?",
    messageLabel: 'Message',
    messagePlaceholder: 'Tell us about your project, ideas, or how we can help...',
    responseLabel: 'Response',
    responseTime: 'within 24 hours',
    sendShort: 'Send',
    sendLong: 'Send Message'
  },
  footer: {
    tagline: 'Custom software for every need, crafted fast and built to last.',
    quickLinksTitle: 'Quick links',
    linkHome: 'Home',
    linkAbout: 'About',
    linkServices: 'Services',
    linkProjects: 'Projects',
    linkContact: 'Contact',
    contactTitle: 'Contact',
    email: 'hello@aja.dev',
    phone: '+1 (555) 010-1234',
    copyrightSuffix: 'AJA. All rights reserved.',
    backToTop: 'Back to top'
  },
  servicesTwo: {
    title: 'Want to know more about us?',
    body: 'Step into an interactive hub to explore our capabilities and see what we build.',
    cta: 'Discover AJA'
  }
} as const

export const THEME_TEXT = {
  // Example theme labels (extend as needed)
  buttons: {
    letsTalk: "Let's Talk",
  },
  navigation: {
    brandA: 'A',
    brandJ: 'J',
    brandA2: 'A',
    sidebarLetsTalk: "LET'S TALK", // explicitly capitalized for sidebar
  }
} as const


