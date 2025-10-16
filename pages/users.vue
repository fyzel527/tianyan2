<template>
  <div class="min-h-screen bg-gray-50">
    <AppHeader />

    <div class="flex">
      <AppSidebar />

      <main class="flex-1 p-6">
        <div class="max-w-7xl mx-auto">
          <!-- 页面标题和操作栏 -->
          <div class="flex items-center justify-between mb-6">
            <div>
              <h1 class="text-2xl font-bold text-gray-900">用户管理</h1>
              <p class="text-sm text-gray-500 mt-1">共 {{ totalUsers }} 个用户</p>
            </div>
            <button
              v-permission="'users:create'"
              @click="showCreateModal = true"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              新建用户
            </button>
          </div>

          <!-- 筛选器 -->
          <div class="bg-white rounded-lg shadow-sm p-4 mb-6">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">搜索</label>
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="用户名、姓名、邮箱..."
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">角色</label>
                <select
                  v-model="filterRole"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">全部角色</option>
                  <option value="group_admin">集团管理员</option>
                  <option value="group_user">集团用户</option>
                  <option value="region_admin">区域管理员</option>
                  <option value="region_user">区域用户</option>
                  <option value="project_admin">项目管理员</option>
                  <option value="project_user">项目用户</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">状态</label>
                <select
                  v-model="filterActive"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">全部状态</option>
                  <option value="true">启用</option>
                  <option value="false">禁用</option>
                </select>
              </div>
              <div class="flex items-end">
                <button
                  @click="loadUsers"
                  class="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                >
                  查询
                </button>
              </div>
            </div>
          </div>

          <!-- 用户表格 -->
          <div class="bg-white rounded-lg shadow-sm overflow-hidden">
            <div v-if="loading" class="p-8 text-center">
              <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p class="text-gray-500 mt-2">加载中...</p>
            </div>

            <div v-else-if="error" class="p-8 text-center text-red-600">
              {{ error }}
            </div>

            <table v-else class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">角色</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">组织</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">联系方式</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">最后登录</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="user in filteredUsers" :key="user._id" class="hover:bg-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <div class="flex-shrink-0 h-10 w-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-medium">
                        {{ user.real_name?.charAt(0) || user.username?.charAt(0) }}
                      </div>
                      <div class="ml-4">
                        <div class="text-sm font-medium text-gray-900">{{ user.real_name }}</div>
                        <div class="text-sm text-gray-500">{{ user.username }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span :class="[
                      'px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full',
                      getRoleBadgeClass(user.role)
                    ]">
                      {{ getRoleLabel(user.role) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">{{ user.organization?.org_name || '-' }}</div>
                    <div class="text-sm text-gray-500">{{ user.organization?.province_name || '' }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">{{ user.email }}</div>
                    <div class="text-sm text-gray-500">{{ user.phone }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span :class="[
                      'px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full',
                      user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    ]">
                      {{ user.is_active ? '启用' : '禁用' }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {{ formatDate(user.last_login_at) }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      @click="editUser(user)"
                      class="text-blue-600 hover:text-blue-900 mr-3"
                    >
                      编辑
                    </button>
                    <button
                      @click="toggleUserStatus(user)"
                      :class="user.is_active ? 'text-orange-600 hover:text-orange-900' : 'text-green-600 hover:text-green-900'"
                      class="mr-3"
                    >
                      {{ user.is_active ? '禁用' : '启用' }}
                    </button>
                    <button
                      @click="deleteUser(user)"
                      class="text-red-600 hover:text-red-900"
                    >
                      删除
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 分页 -->
          <div v-if="!loading && totalUsers > 0" class="mt-6 flex items-center justify-between">
            <div class="text-sm text-gray-700">
              显示 {{ ((currentPage - 1) * pageSize) + 1 }} - {{ Math.min(currentPage * pageSize, totalUsers) }} / 共 {{ totalUsers }} 条
            </div>
            <div class="flex gap-2">
              <button
                @click="currentPage--"
                :disabled="currentPage === 1"
                class="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                上一页
              </button>
              <button
                @click="currentPage++"
                :disabled="currentPage * pageSize >= totalUsers"
                class="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                下一页
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- 创建/编辑用户模态框 -->
    <div
      v-if="showCreateModal || showEditModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="closeModals"
    >
      <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 class="text-xl font-bold text-gray-900">{{ showEditModal ? '编辑用户' : '新建用户' }}</h2>
          <button @click="closeModals" class="text-gray-400 hover:text-gray-600">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form @submit.prevent="saveUser" class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">用户名 *</label>
              <input
                v-model="userForm.username"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">真实姓名 *</label>
              <input
                v-model="userForm.real_name"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">邮箱 *</label>
              <input
                v-model="userForm.email"
                type="email"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">手机号</label>
              <input
                v-model="userForm.phone"
                type="tel"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div v-if="!showEditModal">
              <label class="block text-sm font-medium text-gray-700 mb-2">密码 *</label>
              <input
                v-model="userForm.password"
                type="password"
                :required="!showEditModal"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">角色 *</label>
              <select
                v-model="userForm.role"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="group_admin">集团管理员</option>
                <option value="group_user">集团用户</option>
                <option value="region_admin">区域管理员</option>
                <option value="region_user">区域用户</option>
                <option value="project_admin">项目管理员</option>
                <option value="project_user">项目用户</option>
              </select>
            </div>

            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-2">组织名称</label>
              <input
                v-model="userForm.org_name"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">状态</label>
              <select
                v-model="userForm.is_active"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option :value="true">启用</option>
                <option :value="false">禁用</option>
              </select>
            </div>
          </div>

          <div class="mt-6 flex justify-end gap-3">
            <button
              type="button"
              @click="closeModals"
              class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              取消
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {{ saving ? '保存中...' : '保存' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import AppHeader from '~/components/layout/AppHeader.vue'
import AppSidebar from '~/components/layout/AppSidebar.vue'

// 状态
const users = ref<any[]>([])
const loading = ref(false)
const error = ref('')
const totalUsers = ref(0)
const currentPage = ref(1)
const pageSize = ref(50)

// 筛选
const searchQuery = ref('')
const filterRole = ref('')
const filterActive = ref('')

// 模态框
const showCreateModal = ref(false)
const showEditModal = ref(false)
const saving = ref(false)
const currentEditUser = ref<any>(null)

// 用户表单
const userForm = ref({
  username: '',
  real_name: '',
  email: '',
  phone: '',
  password: '',
  role: 'project_user',
  org_name: '',
  is_active: true
})

// 导入权限控制
import { usePermission } from '~/composables/usePermission'
const { filterByDataScope } = usePermission()

// 计算属性：过滤后的用户
const filteredUsers = computed(() => {
  // 先根据数据范围过滤
  let result = filterByDataScope(users.value, 'organization_id')

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(user =>
      user.username?.toLowerCase().includes(query) ||
      user.real_name?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query)
    )
  }

  if (filterRole.value) {
    result = result.filter(user => user.role === filterRole.value)
  }

  if (filterActive.value !== '') {
    const isActive = filterActive.value === 'true'
    result = result.filter(user => user.is_active === isActive)
  }

  return result
})

// 加载用户列表
const loadUsers = async () => {
  loading.value = true
  error.value = ''

  try {
    const token = localStorage.getItem('token')
    const response = await fetch('http://114.246.204.135:8765/api/auth/users', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.ok) {
      const data = await response.json()
      users.value = data.users || []
      totalUsers.value = users.value.length
    } else {
      error.value = '加载用户列表失败'
    }
  } catch (e) {
    error.value = '网络错误,请稍后重试'
  } finally {
    loading.value = false
  }
}

// 角色标签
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

// 角色徽章样式
const getRoleBadgeClass = (role: string) => {
  if (role?.includes('admin')) {
    return 'bg-purple-100 text-purple-800'
  }
  return 'bg-blue-100 text-blue-800'
}

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 编辑用户
const editUser = (user: any) => {
  currentEditUser.value = user
  userForm.value = {
    username: user.username,
    real_name: user.real_name,
    email: user.email,
    phone: user.phone,
    password: '',
    role: user.role,
    org_name: user.organization?.org_name || '',
    is_active: user.is_active
  }
  showEditModal.value = true
}

// 保存用户
const saveUser = async () => {
  saving.value = true

  try {
    const token = localStorage.getItem('token')
    const url = showEditModal.value
      ? `http://114.246.204.135:8765/api/auth/users/${currentEditUser.value._id}`
      : 'http://114.246.204.135:8765/api/auth/users'

    const method = showEditModal.value ? 'PUT' : 'POST'

    const response = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(userForm.value)
    })

    if (response.ok) {
      closeModals()
      await loadUsers()
    } else {
      const data = await response.json()
      alert(data.detail || '保存失败')
    }
  } catch (e) {
    alert('网络错误,请稍后重试')
  } finally {
    saving.value = false
  }
}

// 切换用户状态
const toggleUserStatus = async (user: any) => {
  if (!confirm(`确定要${user.is_active ? '禁用' : '启用'}用户 ${user.real_name} 吗?`)) {
    return
  }

  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`http://114.246.204.135:8765/api/auth/users/${user._id}/toggle-status`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.ok) {
      await loadUsers()
    } else {
      alert('操作失败')
    }
  } catch (e) {
    alert('网络错误,请稍后重试')
  }
}

// 删除用户
const deleteUser = async (user: any) => {
  if (!confirm(`确定要删除用户 ${user.real_name} 吗?此操作不可恢复!`)) {
    return
  }

  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`http://114.246.204.135:8765/api/auth/users/${user._id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.ok) {
      await loadUsers()
    } else {
      alert('删除失败')
    }
  } catch (e) {
    alert('网络错误,请稍后重试')
  }
}

// 关闭模态框
const closeModals = () => {
  showCreateModal.value = false
  showEditModal.value = false
  currentEditUser.value = null
  userForm.value = {
    username: '',
    real_name: '',
    email: '',
    phone: '',
    password: '',
    role: 'project_user',
    org_name: '',
    is_active: true
  }
}

// 挂载时加载数据
onMounted(() => {
  loadUsers()
})
</script>
