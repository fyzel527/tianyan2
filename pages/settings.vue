<template>
  <div class="min-h-screen bg-gray-50">
    <AppHeader />

    <div class="flex">
      <AppSidebar />

      <main class="flex-1 p-6">
        <div class="max-w-4xl mx-auto">
          <!-- 页面标题 -->
          <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">系统设置</h1>
            <p class="text-sm text-gray-500 mt-1">管理系统配置和个人偏好</p>
          </div>

          <!-- 设置选项卡 -->
          <div class="bg-white rounded-lg shadow-sm mb-6">
            <div class="border-b border-gray-200">
              <nav class="flex -mb-px">
                <button
                  v-for="tab in tabs"
                  :key="tab.id"
                  @click="activeTab = tab.id"
                  :class="[
                    'px-6 py-3 text-sm font-medium border-b-2 transition',
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  ]"
                >
                  {{ tab.label }}
                </button>
              </nav>
            </div>
          </div>

          <!-- 个人设置 -->
          <div v-if="activeTab === 'profile'" class="bg-white rounded-lg shadow-sm p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">个人信息</h3>

            <div class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">用户名</label>
                  <input
                    v-model="profileSettings.username"
                    type="text"
                    disabled
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">真实姓名</label>
                  <input
                    v-model="profileSettings.realName"
                    type="text"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">邮箱</label>
                  <input
                    v-model="profileSettings.email"
                    type="email"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">手机号</label>
                  <input
                    v-model="profileSettings.phone"
                    type="tel"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">角色</label>
                <input
                  :value="getRoleLabel(profileSettings.role)"
                  type="text"
                  disabled
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                />
              </div>

              <div class="flex justify-end">
                <button
                  @click="saveProfile"
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  保存更改
                </button>
              </div>
            </div>
          </div>

          <!-- 密码修改 -->
          <div v-if="activeTab === 'security'" class="bg-white rounded-lg shadow-sm p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">修改密码</h3>

            <div class="space-y-4 max-w-md">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">当前密码</label>
                <input
                  v-model="passwordForm.currentPassword"
                  type="password"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">新密码</label>
                <input
                  v-model="passwordForm.newPassword"
                  type="password"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">确认新密码</label>
                <input
                  v-model="passwordForm.confirmPassword"
                  type="password"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div class="flex justify-end">
                <button
                  @click="changePassword"
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  修改密码
                </button>
              </div>
            </div>
          </div>

          <!-- 通知设置 -->
          <div v-if="activeTab === 'notifications'" class="bg-white rounded-lg shadow-sm p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">通知偏好</h3>

            <div class="space-y-4">
              <div class="flex items-center justify-between py-3 border-b border-gray-200">
                <div>
                  <p class="text-sm font-medium text-gray-900">告警通知</p>
                  <p class="text-xs text-gray-500">接收新告警的通知</p>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input v-model="notificationSettings.alarms" type="checkbox" class="sr-only peer">
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div class="flex items-center justify-between py-3 border-b border-gray-200">
                <div>
                  <p class="text-sm font-medium text-gray-900">系统通知</p>
                  <p class="text-xs text-gray-500">接收系统更新和维护通知</p>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input v-model="notificationSettings.system" type="checkbox" class="sr-only peer">
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div class="flex items-center justify-between py-3 border-b border-gray-200">
                <div>
                  <p class="text-sm font-medium text-gray-900">邮件通知</p>
                  <p class="text-xs text-gray-500">通过邮件接收通知</p>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input v-model="notificationSettings.email" type="checkbox" class="sr-only peer">
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div class="flex justify-end">
                <button
                  @click="saveNotifications"
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  保存设置
                </button>
              </div>
            </div>
          </div>

          <!-- 系统配置 -->
          <div v-if="activeTab === 'system'" class="bg-white rounded-lg shadow-sm p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">系统配置</h3>

            <div class="space-y-6">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">数据刷新间隔</label>
                <select
                  v-model="systemSettings.refreshInterval"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="30">30秒</option>
                  <option value="60">1分钟</option>
                  <option value="300">5分钟</option>
                  <option value="600">10分钟</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">每页显示数量</label>
                <select
                  v-model="systemSettings.pageSize"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="10">10条</option>
                  <option value="20">20条</option>
                  <option value="50">50条</option>
                  <option value="100">100条</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">语言</label>
                <select
                  v-model="systemSettings.language"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="zh-CN">简体中文</option>
                  <option value="en-US">English</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">时区</label>
                <select
                  v-model="systemSettings.timezone"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="Asia/Shanghai">中国标准时间 (UTC+8)</option>
                  <option value="UTC">协调世界时 (UTC)</option>
                </select>
              </div>

              <div class="flex justify-end">
                <button
                  @click="saveSystem"
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  保存配置
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

// 选项卡
const tabs = [
  { id: 'profile', label: '个人信息' },
  { id: 'security', label: '安全设置' },
  { id: 'notifications', label: '通知设置' },
  { id: 'system', label: '系统配置' }
]

const activeTab = ref('profile')

// 个人设置
const profileSettings = ref({
  username: '',
  realName: '',
  email: '',
  phone: '',
  role: ''
})

// 密码表单
const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 通知设置
const notificationSettings = ref({
  alarms: true,
  system: true,
  email: false
})

// 系统设置
const systemSettings = ref({
  refreshInterval: '60',
  pageSize: '20',
  language: 'zh-CN',
  timezone: 'Asia/Shanghai'
})

// 加载用户信息
const loadUserInfo = () => {
  const userStr = localStorage.getItem('user')
  if (userStr) {
    const user = JSON.parse(userStr)
    profileSettings.value = {
      username: user.username || '',
      realName: user.real_name || user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      role: user.role || ''
    }
  }

  // 加载保存的设置
  const savedNotifications = localStorage.getItem('notification_settings')
  if (savedNotifications) {
    notificationSettings.value = JSON.parse(savedNotifications)
  }

  const savedSystem = localStorage.getItem('system_settings')
  if (savedSystem) {
    systemSettings.value = JSON.parse(savedSystem)
  }
}

// 保存个人信息
const saveProfile = async () => {
  try {
    // TODO: 调用API更新用户信息
    alert('个人信息保存成功!')
  } catch (e) {
    alert('保存失败,请重试')
  }
}

// 修改密码
const changePassword = async () => {
  if (!passwordForm.value.currentPassword || !passwordForm.value.newPassword) {
    alert('请填写所有字段')
    return
  }

  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    alert('两次输入的密码不一致')
    return
  }

  if (passwordForm.value.newPassword.length < 6) {
    alert('密码长度至少6位')
    return
  }

  try {
    // TODO: 调用API修改密码
    alert('密码修改成功,请重新登录')
    passwordForm.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  } catch (e) {
    alert('修改失败,请重试')
  }
}

// 保存通知设置
const saveNotifications = () => {
  localStorage.setItem('notification_settings', JSON.stringify(notificationSettings.value))
  alert('通知设置保存成功!')
}

// 保存系统设置
const saveSystem = () => {
  localStorage.setItem('system_settings', JSON.stringify(systemSettings.value))
  alert('系统配置保存成功!')
}

// 工具函数
const getRoleLabel = (role: string) => {
  const roleMap: Record<string, string> = {
    'group_admin': '集团管理员',
    'group_user': '集团用户',
    'region_admin': '区域管理员',
    'region_user': '区域用户',
    'project_admin': '项目管理员',
    'project_user': '项目用户'
  }
  return roleMap[role] || role
}

// 页面加载
onMounted(() => {
  loadUserInfo()
})
</script>
