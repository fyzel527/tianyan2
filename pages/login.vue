<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
    <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
      <!-- Logo和标题 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">华电天眼系统</h1>
        <p class="text-gray-600">智能视频监控与告警管理平台</p>
      </div>

      <!-- 错误提示 -->
      <div v-if="errorMessage" class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
        <p class="text-red-700 text-sm">{{ errorMessage }}</p>
      </div>

      <!-- 登录表单 -->
      <form @submit.prevent="handleLogin" class="space-y-6">
        <div>
          <label for="username" class="block text-sm font-medium text-gray-700 mb-2">
            用户名/邮箱
          </label>
          <input
            id="username"
            v-model="form.username"
            type="text"
            required
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            placeholder="请输入用户名或邮箱"
          />
        </div>

        <div>
          <label for="password" class="block text-sm font-medium text-gray-700 mb-2">
            密码
          </label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            required
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            placeholder="请输入密码"
          />
        </div>

        <div class="flex items-center justify-between">
          <label class="flex items-center">
            <input
              v-model="form.remember"
              type="checkbox"
              class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span class="ml-2 text-sm text-gray-700">记住我</span>
          </label>
          <a href="#" class="text-sm text-blue-600 hover:text-blue-700">忘记密码?</a>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition duration-200 flex items-center justify-center"
        >
          <span v-if="!loading">登录</span>
          <span v-else class="flex items-center">
            <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            登录中...
          </span>
        </button>
      </form>

      <!-- 注册链接 -->
      <div class="mt-6 text-center">
        <p class="text-sm text-gray-600">
          还没有账号？
          <NuxtLink to="/register" class="text-blue-600 hover:text-blue-700 font-medium">
            立即注册
          </NuxtLink>
        </p>
      </div>

      <!-- 测试账号提示 -->
      <div class="mt-4 p-4 bg-blue-50 rounded-lg">
        <p class="text-sm font-medium text-blue-900 mb-2">测试账号:</p>
        <div class="space-y-1 text-xs text-blue-700">
          <p><strong>管理员:</strong> admin / admin123</p>
          <p class="text-gray-500">登录后可查看所有功能</p>
        </div>
      </div>

      <!-- 版本信息 -->
      <div class="mt-6 text-center text-xs text-gray-500">
        <p>华电集团天眼项目二期 v2.0</p>
        <p class="mt-1">© 2025 中国华电集团有限公司</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const form = ref({
  username: '',
  password: '',
  remember: false
})

const loading = ref(false)
const errorMessage = ref('')

const handleLogin = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    // 调用登录API (设置较长超时时间,因为bcrypt验证较慢)
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 60000) // 60秒超时

    const response = await fetch('http://114.246.204.135:8765/api/auth/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: form.value.username,
        password: form.value.password
      }),
      signal: controller.signal
    })

    clearTimeout(timeoutId)

    const data = await response.json()

    if (response.ok && data.success && data.token) {
      // 保存token和用户信息
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user_info))

      console.log('✅ 登录成功:', data.user_info)

      // 如果选择记住我,保存用户名
      if (form.value.remember) {
        localStorage.setItem('remembered_username', form.value.username)
      }

      // 跳转到首页
      window.location.href = '/'
    } else {
      errorMessage.value = data.detail || '登录失败,请检查用户名和密码'
    }
  } catch (error: any) {
    console.error('❌ 登录请求失败:', error)
    if (error.name === 'AbortError') {
      errorMessage.value = '登录超时,后端服务响应较慢,请稍后重试'
    } else {
      errorMessage.value = '网络错误,请稍后重试'
    }
  } finally {
    loading.value = false
  }
}

// 页面加载时恢复记住的用户名
onMounted(() => {
  const rememberedUsername = localStorage.getItem('remembered_username')
  if (rememberedUsername) {
    form.value.username = rememberedUsername
    form.value.remember = true
  }
})
</script>
