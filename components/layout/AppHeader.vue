<template>
  <header class="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
    <div class="container flex h-14 max-w-screen-2xl items-center px-4">
      <div class="flex items-center gap-2">
        <svg class="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
        <span class="text-lg font-semibold">工程建设管理平台</span>
      </div>

      <div class="flex-1" />

      <nav class="flex items-center gap-4">
        <span class="text-sm text-muted-foreground">新疆华电吐鲁番高昌热电联产项目</span>

        <!-- 用户信息下拉 -->
        <div v-if="currentUser" class="relative">
          <button
            @click="showUserMenu = !showUserMenu"
            class="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition"
          >
            <div class="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-medium">
              {{ currentUser.real_name?.charAt(0) || currentUser.username?.charAt(0) || 'U' }}
            </div>
            <span class="text-sm font-medium">{{ currentUser.real_name || currentUser.username }}</span>
          </button>

          <!-- 下拉菜单 -->
          <div
            v-if="showUserMenu"
            class="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2"
          >
            <div class="px-4 py-3 border-b border-gray-100">
              <p class="text-sm font-medium text-gray-900">{{ currentUser.real_name }}</p>
              <p class="text-xs text-gray-500">{{ currentUser.email }}</p>
              <p class="text-xs text-gray-400 mt-1">角色: {{ roleLabel }}</p>
            </div>
            <button
              @click="handleLogout"
              class="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition"
            >
              退出登录
            </button>
          </div>
        </div>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'

const currentUser = ref<any>(null)
const showUserMenu = ref(false)

const roleLabel = computed(() => {
  const roleMap: Record<string, string> = {
    'group_admin': '集团管理员',
    'group_user': '集团用户',
    'region_admin': '区域管理员',
    'region_user': '区域用户',
    'project_admin': '项目管理员',
    'project_user': '项目用户'
  }
  return roleMap[currentUser.value?.role] || currentUser.value?.role || '未知'
})

const handleLogout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  window.location.href = '/login'
}

onMounted(() => {
  const userStr = localStorage.getItem('user')
  if (userStr) {
    try {
      currentUser.value = JSON.parse(userStr)
    } catch (e) {
      console.error('解析用户信息失败:', e)
    }
  }
})

// 点击外部关闭菜单
if (process.client) {
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement
    if (!target.closest('.relative')) {
      showUserMenu.value = false
    }
  })
}
</script>
