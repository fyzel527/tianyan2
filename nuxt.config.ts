// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@vueuse/nuxt'
  ],

  css: ['~/assets/css/main.css'],

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    configPath: 'tailwind.config.js',
    exposeConfig: false,
    viewer: true,
  },

  typescript: {
    strict: true,
    typeCheck: false
  },

  app: {
    head: {
      title: '工程建设管理平台',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '新疆华电吐鲁番高昌热电联产项目工程建设管理平台' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
      ]
    }
  },

  runtimeConfig: {
    public: {
      couchdbUrl: process.env.COUCHDB_URL || 'http://localhost:5984',
      couchdbUser: process.env.COUCHDB_USER || 'admin',
      couchdbPassword: process.env.COUCHDB_PASSWORD || 'evolution1,'
    }
  },

  // 安全响应头配置
  nitro: {
    compressPublicAssets: true, // 启用 Gzip/Brotli 压缩
    routeRules: {
      '/**': {
        headers: {
          // 防止 MIME 类型嗅探
          'X-Content-Type-Options': 'nosniff',
          // 防止点击劫持
          'X-Frame-Options': 'SAMEORIGIN',
          // XSS 保护
          'X-XSS-Protection': '1; mode=block',
          // 推荐人策略
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          // 权限策略
          'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        }
      }
    }
  },

  compatibilityDate: '2024-04-03',

  components: {
    global: true,
    dirs: [
      '~/components',
      '~/components/ui',
      '~/components/charts',
      '~/components/tables',
      '~/components/kpi',
      '~/components/layout',
      '~/components/steps',
      '~/components/video',
      '~/components/demo',
    ],
  },

  imports: {
    dirs: [
      'composables/**',
      'types/**'
    ]
  },

  vite: {
    optimizeDeps: {
      include: ['naive-ui', 'vueuc', '@css-render/vue3-ssr']
    },
    ssr: {
      noExternal: ['naive-ui', 'vueuc', '@css-render/vue3-ssr', '@juggle/resize-observer']
    }
  },

  build: {
    transpile: ['naive-ui', 'vueuc', '@css-render/vue3-ssr', '@juggle/resize-observer']
  }
})
