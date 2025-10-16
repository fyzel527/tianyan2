<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
    <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg">
      <!-- Logo和标题 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">用户注册</h1>
        <p class="text-gray-600">华电天眼智能监控系统</p>
      </div>

      <!-- 成功提示 -->
      <div v-if="successMessage" class="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
        <p class="text-green-700 text-sm font-medium mb-2">✅ {{ successMessage }}</p>
        <p class="text-green-600 text-xs">您的账号正在等待管理员审批，审批通过后即可登录。</p>
        <NuxtLink to="/login" class="mt-2 inline-block text-green-700 underline text-sm">
          返回登录页面
        </NuxtLink>
      </div>

      <!-- 错误提示 -->
      <div v-if="errorMessage" class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
        <p class="text-red-700 text-sm">{{ errorMessage }}</p>
      </div>

      <!-- 注册表单 -->
      <form v-if="!successMessage" @submit.prevent="handleRegister" class="space-y-5">
        <!-- 用户名 -->
        <div>
          <label for="username" class="block text-sm font-medium text-gray-700 mb-1">
            用户名 <span class="text-red-500">*</span>
          </label>
          <input
            id="username"
            v-model="form.username"
            type="text"
            required
            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            placeholder="请输入用户名（4-20个字符）"
            minlength="4"
            maxlength="20"
          />
        </div>

        <!-- 真实姓名 -->
        <div>
          <label for="real_name" class="block text-sm font-medium text-gray-700 mb-1">
            真实姓名 <span class="text-red-500">*</span>
          </label>
          <input
            id="real_name"
            v-model="form.real_name"
            type="text"
            required
            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            placeholder="请输入真实姓名"
          />
        </div>

        <!-- 邮箱 -->
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-1">
            邮箱 <span class="text-red-500">*</span>
          </label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            required
            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            placeholder="请输入邮箱地址"
          />
        </div>

        <!-- 手机号 -->
        <div>
          <label for="phone" class="block text-sm font-medium text-gray-700 mb-1">
            手机号
          </label>
          <input
            id="phone"
            v-model="form.phone"
            type="tel"
            pattern="[0-9]{11}"
            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            placeholder="请输入11位手机号（可选）"
          />
        </div>

        <!-- 所属省份 -->
        <div>
          <label for="province" class="block text-sm font-medium text-gray-700 mb-1">
            所属省份 <span class="text-red-500">*</span>
          </label>
          <select
            id="province"
            v-model="form.province_code"
            required
            @change="handleProvinceChange"
            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
          >
            <option value="">请选择省份</option>
            <option v-for="province in provinces" :key="province.code" :value="province.code">
              {{ province.name }}
            </option>
          </select>
        </div>

        <!-- 所属项目 -->
        <div>
          <label for="project" class="block text-sm font-medium text-gray-700 mb-1">
            所属项目 <span class="text-red-500">*</span>
          </label>
          <select
            id="project"
            v-model="form.org_id"
            required
            :disabled="!form.province_code || loadingProjects"
            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition disabled:bg-gray-100"
          >
            <option value="">{{ loadingProjects ? '加载中...' : '请先选择省份' }}</option>
            <option v-for="project in projects" :key="project.id" :value="project.id">
              {{ project.name }} ({{ project.status_display }})
            </option>
          </select>
          <p v-if="selectedProject" class="mt-1 text-xs text-gray-500">
            项目类型: {{ selectedProject.project_type }} |
            摄像头: {{ selectedProject.camera_count }} 个 |
            在线: {{ selectedProject.online_cameras }} 个
          </p>
        </div>

        <!-- 密码 -->
        <div>
          <label for="password" class="block text-sm font-medium text-gray-700 mb-1">
            密码 <span class="text-red-500">*</span>
          </label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            required
            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            placeholder="请输入密码（至少6个字符）"
            minlength="6"
          />
          <p class="mt-1 text-xs text-gray-500">密码长度至少6个字符</p>
        </div>

        <!-- 确认密码 -->
        <div>
          <label for="confirm_password" class="block text-sm font-medium text-gray-700 mb-1">
            确认密码 <span class="text-red-500">*</span>
          </label>
          <input
            id="confirm_password"
            v-model="form.confirm_password"
            type="password"
            required
            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            placeholder="请再次输入密码"
          />
          <p v-if="form.password && form.confirm_password && form.password !== form.confirm_password"
             class="mt-1 text-xs text-red-600">
            ⚠️ 两次输入的密码不一致
          </p>
        </div>

        <!-- 注册按钮 -->
        <button
          type="submit"
          :disabled="loading || !isFormValid"
          class="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition duration-200 flex items-center justify-center"
        >
          <span v-if="!loading">立即注册</span>
          <span v-else class="flex items-center">
            <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            注册中...
          </span>
        </button>

        <!-- 返回登录 -->
        <div class="text-center">
          <p class="text-sm text-gray-600">
            已有账号？
            <NuxtLink to="/login" class="text-blue-600 hover:text-blue-700 font-medium">
              立即登录
            </NuxtLink>
          </p>
        </div>
      </form>

      <!-- 版本信息 -->
      <div class="mt-6 text-center text-xs text-gray-500">
        <p>华电集团天眼项目二期 v2.0</p>
        <p class="mt-1">© 2025 中国华电集团有限公司</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// 表单数据
const form = ref({
  username: '',
  real_name: '',
  email: '',
  password: '',
  confirm_password: '',
  phone: '',
  province_code: '',
  org_id: ''
})

// 状态
const loading = ref(false)
const loadingProjects = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// 数据列表
const provinces = ref<any[]>([])
const projects = ref<any[]>([])

// 计算属性
const selectedProject = computed(() => {
  return projects.value.find(p => p.id === form.value.org_id)
})

const isFormValid = computed(() => {
  return (
    form.value.username.length >= 4 &&
    form.value.real_name &&
    form.value.email &&
    form.value.password.length >= 6 &&
    form.value.password === form.value.confirm_password &&
    form.value.province_code &&
    form.value.org_id
  )
})

// 加载省份列表
const loadProvinces = async () => {
  try {
    const response = await fetch('http://114.246.204.135:8765/api/public/provinces')
    const data = await response.json()

    if (response.ok && data.success) {
      provinces.value = data.provinces
      console.log('✅ 加载省份列表成功:', data.provinces.length, '个省份')
    } else {
      throw new Error(data.detail || '加载省份列表失败')
    }
  } catch (error: any) {
    console.error('❌ 加载省份列表失败:', error)
    errorMessage.value = '加载省份列表失败，请刷新页面重试'
  }
}

// 省份变化处理
const handleProvinceChange = async () => {
  // 重置项目选择
  form.value.org_id = ''
  projects.value = []

  if (!form.value.province_code) {
    return
  }

  loadingProjects.value = true
  errorMessage.value = ''

  try {
    const response = await fetch(
      `http://114.246.204.135:8765/api/public/projects?province_code=${form.value.province_code}`
    )
    const data = await response.json()

    if (response.ok && data.success) {
      projects.value = data.projects
      console.log('✅ 加载项目列表成功:', data.projects.length, '个项目')

      if (projects.value.length === 0) {
        errorMessage.value = '该省份下暂无可用项目'
      }
    } else {
      throw new Error(data.detail || '加载项目列表失败')
    }
  } catch (error: any) {
    console.error('❌ 加载项目列表失败:', error)
    errorMessage.value = '加载项目列表失败，请重新选择省份'
  } finally {
    loadingProjects.value = false
  }
}

// 注册处理
const handleRegister = async () => {
  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    // 验证密码匹配
    if (form.value.password !== form.value.confirm_password) {
      throw new Error('两次输入的密码不一致')
    }

    // 调用注册API
    const response = await fetch('http://114.246.204.135:8765/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: form.value.username,
        real_name: form.value.real_name,
        email: form.value.email,
        password: form.value.password,
        phone: form.value.phone || null,
        org_id: form.value.org_id,
        province_code: form.value.province_code
      })
    })

    const data = await response.json()

    if (response.ok && data.success) {
      successMessage.value = data.message || '注册成功！'
      console.log('✅ 注册成功:', data)

      // 清空表单
      form.value = {
        username: '',
        real_name: '',
        email: '',
        password: '',
        confirm_password: '',
        phone: '',
        province_code: '',
        org_id: ''
      }
      projects.value = []
    } else {
      errorMessage.value = data.detail || '注册失败，请检查输入信息'
    }
  } catch (error: any) {
    console.error('❌ 注册请求失败:', error)
    errorMessage.value = error.message || '网络错误，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 页面加载时获取省份列表
onMounted(() => {
  loadProvinces()
})
</script>
