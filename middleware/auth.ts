export default defineNuxtRouteMiddleware((to, from) => {
  // 在客户端执行
  if (process.client) {
    // 修复：统一使用 'auth_token' 字段名，与 stores/auth.ts 保持一致
    const token = localStorage.getItem('auth_token')

    // 如果没有token且不是访问登录页,重定向到登录页
    if (!token && to.path !== '/login') {
      return navigateTo('/login')
    }

    // 如果已登录且访问登录页,重定向到首页
    if (token && to.path === '/login') {
      return navigateTo('/')
    }
  }
})
