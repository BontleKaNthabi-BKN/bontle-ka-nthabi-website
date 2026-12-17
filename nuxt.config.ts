// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/robots',
    '@nuxtjs/sitemap',
    'nuxt-schema-org',
    '@nuxtjs/color-mode'
  ],
  runtimeConfig: {
    // Private config that only the server can access
    recaptchaSecretKey: process.env.NUXT_RECAPTCHA_SECRET_KEY || '',
    emailProvider: process.env.EMAIL_PROVIDER || 'mailersend',
    emailFromEmail: process.env.EMAIL_FROM_EMAIL || 'noreply@bknbeautyacademy.co.za',
    emailFromName: process.env.EMAIL_FROM_NAME || 'Beauty Academy',
    mailersendApiKey: process.env.MAILERSEND_API_KEY || '',
    mailgunApiKey: process.env.MAILGUN_API_KEY || '',
    mailgunDomain: process.env.MAILGUN_DOMAIN || '',
    sendgridApiKey: process.env.SENDGRID_API_KEY || '',
    awsSesAccessKeyId: process.env.AWS_SES_ACCESS_KEY_ID || '',
    awsSesSecretAccessKey: process.env.AWS_SES_SECRET_ACCESS_KEY || '',
    awsSesRegion: process.env.AWS_SES_REGION || 'us-east-1',
    googleDriveClientId: process.env.GOOGLE_DRIVE_CLIENT_ID || '',
    googleDriveClientSecret: process.env.GOOGLE_DRIVE_CLIENT_SECRET || '',
    googleDriveRedirectUri: process.env.GOOGLE_DRIVE_REDIRECT_URI || '',
    googleDriveRefreshToken: process.env.GOOGLE_DRIVE_REFRESH_TOKEN || '',
    adminEmail: process.env.ADMIN_EMAIL || 'admin@example.com',

    // Public config that is exposed to the client
    public: {
      recaptchaSiteKey: process.env.NUXT_PUBLIC_RECAPTCHA_SITE_KEY || '',
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://www.bknbeautyacademy.co.za'
    }
  },
  colorMode: {
    classSuffix: '',
    preference: 'system',
    fallback: 'light'
  },
  nitro: {
    experimental: {
      openAPI: true
    },
    // Bundle the email templates into the server output so they are readable at
    // runtime via useStorage('assets:templates'). Reading them from a
    // process.cwd()-relative path does not work in the deployed Netlify
    // function, where the server/templates files are not present.
    serverAssets: [
      { baseName: 'templates', dir: 'server/templates' }
    ]
  },
  routeRules: {
    // Services page was consolidated into Courses; keep old links working.
    '/services': { redirect: '/courses' }
  },
  typescript: {
    shim: false
  },
  tailwindcss: {
    viewer: false
  },
  // SEO Configuration
  site: {
    url: process.env.NUXT_PUBLIC_SITE_URL || 'https://www.bknbeautyacademy.co.za',
    name: 'BKN Beauty Academy',
    description: 'Accredited beauty courses and professional training in South Africa. Join us for certified beauty education and career development.',
  },
  sitemap: {
    hostname: process.env.NUXT_PUBLIC_SITE_URL || 'https://www.bknbeautyacademy.co.za',
    gzip: true,
    routes: [
      '/',
      '/about',
      '/courses',
      '/gallery',
      '/admissions',
      '/application',
      '/enquiry',
      '/contact'
    ]
  },
  robots: {
    rules: {
      UserAgent: '*',
      Disallow: []
    }
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      // Page titles already include the brand name; keep them verbatim instead
      // of letting nuxt-site-config append a second " - BKN Beauty Academy".
      titleTemplate: '%s',
      title: 'BKN Beauty Academy | Accredited Beauty Courses in Rustenburg, South Africa',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Join BKN Beauty Academy for accredited beauty courses in South Africa. Professional training in makeup, nails, skincare & more. Enroll today!'
        },
        { name: 'keywords', content: 'beauty academy, beauty courses, beauty school, south africa, accredited courses, makeup artistry, nail technology, eyelash extensions, waxing, facials, massage, beauty training' },
        { name: 'author', content: 'BKN Beauty Academy' },
        { name: 'robots', content: 'index, follow' },

        // Open Graph / Facebook
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: process.env.NUXT_PUBLIC_SITE_URL || 'https://www.bknbeautyacademy.co.za' },
        { property: 'og:title', content: 'BKN Beauty Academy | Accredited Beauty Courses in South Africa' },
        {
          property: 'og:description',
          content: 'Join BKN Beauty Academy for accredited beauty courses in South Africa. Professional training in makeup, nails, skincare & more.'
        },
        { property: 'og:image', content: '/images/og-image.jpg' }, // Placeholder - will need actual image

        // Twitter
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:url', content: process.env.NUXT_PUBLIC_SITE_URL || 'https://www.bknbeautyacademy.co.za' },
        { name: 'twitter:title', content: 'BKN Beauty Academy | Accredited Beauty Courses in South Africa' },
        {
          name: 'twitter:description',
          content: 'Join BKN Beauty Academy for accredited beauty courses in South Africa. Professional training in makeup, nails, skincare & more.'
        },
        { name: 'twitter:image', content: '/images/twitter-card.jpg' } // Placeholder - will need actual image
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'canonical', href: process.env.NUXT_PUBLIC_SITE_URL || 'https://www.bknbeautyacademy.co.za' }
      ],
      script: [
        // Load reCAPTCHA script
        {
          src: 'https://www.google.com/recaptcha/api.js?render=' + (process.env.NUXT_PUBLIC_RECAPTCHA_SITE_KEY || ''),
          async: true,
          defer: true
        }
      ]
    }
  }
})