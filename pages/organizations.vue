<template>
  <div class="min-h-screen bg-gray-50">
    <AppHeader />

    <div class="flex">
      <AppSidebar />

      <main class="flex-1 p-6">
        <div class="max-w-7xl mx-auto">
          <!-- 页面标题 -->
          <div class="flex items-center justify-between mb-6">
            <div>
              <h1 class="text-2xl font-bold text-gray-900">组织管理</h1>
              <p class="text-sm text-gray-500 mt-1">共 {{ totalOrgs }} 个组织</p>
            </div>
            <button
              v-permission="'organizations:create'"
              @click="showCreateModal = true"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              新建组织
            </button>
          </div>

          <!-- 统计卡片 -->
          <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div class="bg-white rounded-lg shadow-sm p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">总组织数</p>
                  <p class="text-2xl font-bold text-gray-900 mt-2">{{ totalOrgs }}</p>
                </div>
                <div class="p-3 bg-blue-100 rounded-lg">
                  <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">省份数</p>
                  <p class="text-2xl font-bold text-gray-900 mt-2">{{ provinceCount }}</p>
                </div>
                <div class="p-3 bg-green-100 rounded-lg">
                  <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">摄像头总数</p>
                  <p class="text-2xl font-bold text-gray-900 mt-2">{{ totalCameras }}</p>
                </div>
                <div class="p-3 bg-purple-100 rounded-lg">
                  <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">在线率</p>
                  <p class="text-2xl font-bold text-gray-900 mt-2">{{ onlineRate }}%</p>
                </div>
                <div class="p-3 bg-yellow-100 rounded-lg">
                  <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <!-- 筛选器 -->
          <div class="bg-white rounded-lg shadow-sm p-4 mb-6">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">搜索</label>
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="组织名称..."
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">省份</label>
                <select
                  v-model="filterProvince"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">全部省份</option>
                  <option v-for="province in provinces" :key="province" :value="province">
                    {{ province }}
                  </option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">排序</label>
                <select
                  v-model="sortBy"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="name">名称</option>
                  <option value="camera_count">摄像头数量</option>
                  <option value="province">省份</option>
                </select>
              </div>
              <div class="flex items-end">
                <button
                  @click="loadOrganizations"
                  class="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                >
                  查询
                </button>
              </div>
            </div>
          </div>

          <!-- 组织列表 -->
          <div class="bg-white rounded-lg shadow-sm overflow-hidden">
            <div v-if="loading" class="p-8 text-center">
              <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p class="text-gray-500 mt-2">加载中...</p>
            </div>

            <div v-else-if="error" class="p-8 text-center text-red-600">
              {{ error }}
            </div>

            <div v-else>
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">组织名称</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">省份</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">摄像头数量</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">在线率</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                    <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr v-for="org in paginatedOrganizations" :key="org._id" class="hover:bg-gray-50">
                    <td class="px-6 py-4">
                      <div class="flex items-center">
                        <div class="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                          </svg>
                        </div>
                        <div class="ml-4">
                          <div class="text-sm font-medium text-gray-900">{{ org.name }}</div>
                          <div class="text-sm text-gray-500">{{ org._id }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {{ org.province || '未设置' }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {{ org.camera_count || 0 }} 个
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center">
                        <div class="flex-1 h-2 bg-gray-200 rounded-full mr-2" style="max-width: 100px;">
                          <div
                            class="h-2 rounded-full"
                            :class="getOnlineRateColor(org.online_rate || 0)"
                            :style="{ width: (org.online_rate || 0) + '%' }"
                          ></div>
                        </div>
                        <span class="text-sm text-gray-900">{{ org.online_rate || 0 }}%</span>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {{ formatDate(org.created_at) }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        @click="viewOrganization(org)"
                        class="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        查看
                      </button>
                      <button
                        v-permission="'organizations:update'"
                        @click="editOrganization(org)"
                        class="text-green-600 hover:text-green-900 mr-3"
                      >
                        编辑
                      </button>
                      <button
                        v-permission="'organizations:delete'"
                        @click="deleteOrganization(org)"
                        class="text-red-600 hover:text-red-900"
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>

              <!-- 分页 -->
              <div class="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                <div class="flex-1 flex justify-between sm:hidden">
                  <button
                    @click="currentPage--"
                    :disabled="currentPage === 1"
                    class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                  >
                    上一页
                  </button>
                  <button
                    @click="currentPage++"
                    :disabled="currentPage >= totalPages"
                    class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                  >
                    下一页
                  </button>
                </div>
                <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p class="text-sm text-gray-700">
                      显示第 <span class="font-medium">{{ (currentPage - 1) * pageSize + 1 }}</span> 到
                      <span class="font-medium">{{ Math.min(currentPage * pageSize, filteredOrganizations.length) }}</span> 条，
                      共 <span class="font-medium">{{ filteredOrganizations.length }}</span> 条
                    </p>
                  </div>
                  <div>
                    <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                      <button
                        @click="currentPage--"
                        :disabled="currentPage === 1"
                        class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                      >
                        上一页
                      </button>
                      <button
                        v-for="page in visiblePages"
                        :key="page"
                        @click="currentPage = page"
                        :class="[
                          'relative inline-flex items-center px-4 py-2 border text-sm font-medium',
                          page === currentPage
                            ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        ]"
                      >
                        {{ page }}
                      </button>
                      <button
                        @click="currentPage++"
                        :disabled="currentPage >= totalPages"
                        class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                      >
                        下一页
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- 组织详情模态框 (简化版) -->
    <div v-if="showDetailModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-bold text-gray-900">组织详情</h2>
          <button @click="showDetailModal = false" class="text-gray-400 hover:text-gray-600">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div v-if="selectedOrg" class="space-y-4">
          <div class="border-b pb-4">
            <h3 class="text-lg font-semibold text-gray-900">{{ selectedOrg.name }}</h3>
            <p class="text-sm text-gray-500 mt-1">{{ selectedOrg._id }}</p>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm font-medium text-gray-500">省份</p>
              <p class="text-base text-gray-900 mt-1">{{ selectedOrg.province || '未设置' }}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500">摄像头数量</p>
              <p class="text-base text-gray-900 mt-1">{{ selectedOrg.camera_count || 0 }} 个</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500">在线率</p>
              <p class="text-base text-gray-900 mt-1">{{ selectedOrg.online_rate || 0 }}%</p>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500">创建时间</p>
              <p class="text-base text-gray-900 mt-1">{{ formatDate(selectedOrg.created_at) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usePermission } from '~/composables/usePermission'

const { filterByDataScope } = usePermission()

// 数据
const organizations = ref<any[]>([])
const totalOrgs = ref(0)
const provinceCount = ref(0)
const totalCameras = ref(0)
const onlineRate = ref(0)
const loading = ref(false)
const error = ref('')

// 筛选
const searchQuery = ref('')
const filterProvince = ref('')
const sortBy = ref('name')

// 分页
const currentPage = ref(1)
const pageSize = ref(20)

// 模态框
const showCreateModal = ref(false)
const showDetailModal = ref(false)
const selectedOrg = ref<any>(null)

// 省份列表
const provinces = computed(() => {
  const provinceSet = new Set<string>()
  organizations.value.forEach(org => {
    if (org.province) {
      provinceSet.add(org.province)
    }
  })
  return Array.from(provinceSet).sort()
})

// 过滤后的组织
const filteredOrganizations = computed(() => {
  // 先根据数据范围过滤
  let result = filterByDataScope(organizations.value, '_id')

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(org =>
      org.name?.toLowerCase().includes(query) ||
      org._id?.toLowerCase().includes(query)
    )
  }

  if (filterProvince.value) {
    result = result.filter(org => org.province === filterProvince.value)
  }

  // 排序
  result.sort((a, b) => {
    if (sortBy.value === 'name') {
      return (a.name || '').localeCompare(b.name || '')
    } else if (sortBy.value === 'camera_count') {
      return (b.camera_count || 0) - (a.camera_count || 0)
    } else if (sortBy.value === 'province') {
      return (a.province || '').localeCompare(b.province || '')
    }
    return 0
  })

  return result
})

// 分页数据
const totalPages = computed(() => Math.ceil(filteredOrganizations.value.length / pageSize.value))

const paginatedOrganizations = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredOrganizations.value.slice(start, end)
})

const visiblePages = computed(() => {
  const pages: number[] = []
  const total = totalPages.value
  const current = currentPage.value
  const delta = 2

  for (let i = Math.max(2, current - delta); i <= Math.min(total - 1, current + delta); i++) {
    pages.push(i)
  }

  if (current - delta > 2) {
    pages.unshift(-1)
  }
  if (current + delta < total - 1) {
    pages.push(-1)
  }

  pages.unshift(1)
  if (total > 1) {
    pages.push(total)
  }

  return pages.filter((v, i, a) => a.indexOf(v) === i && v > 0)
})

// 加载组织列表
const loadOrganizations = async () => {
  loading.value = true
  error.value = ''

  try {
    const token = localStorage.getItem('token')
    const response = await fetch('http://114.246.204.135:8765/api/couchdb/organizations/_all_docs?include_docs=true', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.ok) {
      const data = await response.json()
      organizations.value = data.rows
        .filter((row: any) => row.doc && row.doc.type === 'organization')
        .map((row: any) => row.doc)

      totalOrgs.value = organizations.value.length

      // 计算省份数
      provinceCount.value = provinces.value.length

      // 计算总摄像头数和平均在线率
      let totalCams = 0
      let totalOnline = 0
      organizations.value.forEach(org => {
        totalCams += org.camera_count || 0
        totalOnline += (org.online_rate || 0) * (org.camera_count || 0) / 100
      })
      totalCameras.value = totalCams
      onlineRate.value = totalCams > 0 ? Math.round((totalOnline / totalCams) * 100) : 0

    } else {
      error.value = '加载组织列表失败'
    }
  } catch (e) {
    error.value = '网络错误,请稍后重试'
  } finally {
    loading.value = false
  }
}

// 查看组织
const viewOrganization = (org: any) => {
  selectedOrg.value = org
  showDetailModal.value = true
}

// 编辑组织
const editOrganization = (org: any) => {
  alert('编辑功能开发中...')
}

// 删除组织
const deleteOrganization = (org: any) => {
  if (confirm(`确定删除组织 "${org.name}" 吗?`)) {
    alert('删除功能开发中...')
  }
}

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

// 在线率颜色
const getOnlineRateColor = (rate: number) => {
  if (rate >= 80) return 'bg-green-500'
  if (rate >= 60) return 'bg-yellow-500'
  return 'bg-red-500'
}

// 页面加载时获取数据
onMounted(() => {
  loadOrganizations()
})
</script>
