<template>
  <div class="min-h-screen bg-gray-50">
    <AppHeader />

    <div class="flex">
      <AppSidebar />

      <main class="flex-1 p-6">
        <div class="max-w-7xl mx-auto">
          <!-- 页面标题和统计 -->
          <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">摄像头管理</h1>
            <div class="flex gap-4 mt-4">
              <div class="bg-white px-6 py-4 rounded-lg shadow-sm">
                <div class="text-sm text-gray-500">总数</div>
                <div class="text-2xl font-bold text-gray-900">{{ totalCameras }}</div>
              </div>
              <div class="bg-white px-6 py-4 rounded-lg shadow-sm">
                <div class="text-sm text-gray-500">在线</div>
                <div class="text-2xl font-bold text-green-600">{{ onlineCameras }}</div>
              </div>
              <div class="bg-white px-6 py-4 rounded-lg shadow-sm">
                <div class="text-sm text-gray-500">离线</div>
                <div class="text-2xl font-bold text-red-600">{{ offlineCameras }}</div>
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
                  placeholder="摄像头名称、位置、序列号..."
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">状态</label>
                <select
                  v-model="filterStatus"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">全部状态</option>
                  <option value="online">在线</option>
                  <option value="offline">离线</option>
                </select>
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
              <div class="flex items-end">
                <button
                  @click="loadCameras"
                  class="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                >
                  查询
                </button>
              </div>
            </div>
          </div>

          <!-- 摄像头表格 -->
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
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">摄像头</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">位置</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">型号</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">网络</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">最后上线</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="camera in paginatedCameras" :key="camera._id" class="hover:bg-gray-50">
                  <td class="px-6 py-4">
                    <div class="flex items-center">
                      <svg class="w-10 h-10 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <div>
                        <div class="text-sm font-medium text-gray-900">{{ camera.camera_name || camera.camera_id }}</div>
                        <div class="text-sm text-gray-500">{{ camera.camera_id }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4">
                    <div class="text-sm text-gray-900">{{ camera.location?.name || '-' }}</div>
                    <div class="text-sm text-gray-500">
                      {{ camera.location?.province || '' }} {{ camera.location?.city || '' }}
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">{{ camera.model || '-' }}</div>
                    <div class="text-sm text-gray-500">{{ camera.manufacturer || '' }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span :class="[
                      'px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full',
                      camera.status === 'online' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    ]">
                      {{ camera.status === 'online' ? '在线' : '离线' }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">{{ camera.network?.type || '-' }}</div>
                    <div class="text-sm text-gray-500">{{ camera.network?.ip_address || '' }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {{ formatDate(camera.last_online_at) }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      @click="viewCamera(camera)"
                      class="text-blue-600 hover:text-blue-900 mr-3"
                    >
                      查看
                    </button>
                    <button
                      @click="controlCamera(camera)"
                      class="text-green-600 hover:text-green-900"
                    >
                      控制
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 分页 -->
          <div v-if="!loading && filteredCameras.length > 0" class="mt-6 flex items-center justify-between">
            <div class="text-sm text-gray-700">
              显示 {{ ((currentPage - 1) * pageSize) + 1 }} - {{ Math.min(currentPage * pageSize, filteredCameras.length) }} / 共 {{ filteredCameras.length }} 条
            </div>
            <div class="flex gap-2">
              <button
                @click="currentPage--"
                :disabled="currentPage === 1"
                class="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                上一页
              </button>
              <div class="px-4 py-2 border border-gray-300 rounded-lg bg-gray-50">
                第 {{ currentPage }} / {{ totalPages }} 页
              </div>
              <button
                @click="currentPage++"
                :disabled="currentPage === totalPages"
                class="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                下一页
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- 摄像头详情模态框 -->
    <div
      v-if="showDetailModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="closeModal"
    >
      <div class="bg-white rounded-lg shadow-xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 class="text-xl font-bold text-gray-900">摄像头详情</h2>
          <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div v-if="selectedCamera" class="p-6">
          <dl class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <dt class="text-sm font-medium text-gray-500">摄像头ID</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ selectedCamera.camera_id }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">名称</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ selectedCamera.camera_name || '-' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">型号</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ selectedCamera.model || '-' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">厂商</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ selectedCamera.manufacturer || '-' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">序列号</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ selectedCamera.serial_number || '-' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">状态</dt>
              <dd class="mt-1">
                <span :class="[
                  'px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full',
                  selectedCamera.status === 'online' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                ]">
                  {{ selectedCamera.status === 'online' ? '在线' : '离线' }}
                </span>
              </dd>
            </div>
            <div class="md:col-span-2">
              <dt class="text-sm font-medium text-gray-500">位置</dt>
              <dd class="mt-1 text-sm text-gray-900">
                {{ selectedCamera.location?.province || '' }}
                {{ selectedCamera.location?.city || '' }}
                {{ selectedCamera.location?.name || '' }}
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">IP地址</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ selectedCamera.network?.ip_address || '-' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">端口</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ selectedCamera.network?.port || '-' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">安装日期</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatDate(selectedCamera.installed_at) }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">最后上线</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatDate(selectedCamera.last_online_at) }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import AppHeader from '~/components/layout/AppHeader.vue'
import AppSidebar from '~/components/layout/AppSidebar.vue'

// 状态
const cameras = ref<any[]>([])
const loading = ref(false)
const error = ref('')
const currentPage = ref(1)
const pageSize = ref(20)

// 筛选
const searchQuery = ref('')
const filterStatus = ref('')
const filterProvince = ref('')

// 模态框
const showDetailModal = ref(false)
const selectedCamera = ref<any>(null)

// 计算属性：省份列表
const provinces = computed(() => {
  const provinceSet = new Set<string>()
  cameras.value.forEach(camera => {
    if (camera.location?.province) {
      provinceSet.add(camera.location.province)
    }
  })
  return Array.from(provinceSet).sort()
})

// 计算属性：过滤后的摄像头
const filteredCameras = computed(() => {
  let result = cameras.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(camera =>
      camera.camera_name?.toLowerCase().includes(query) ||
      camera.camera_id?.toLowerCase().includes(query) ||
      camera.location?.name?.toLowerCase().includes(query) ||
      camera.serial_number?.toLowerCase().includes(query)
    )
  }

  if (filterStatus.value) {
    result = result.filter(camera => camera.status === filterStatus.value)
  }

  if (filterProvince.value) {
    result = result.filter(camera => camera.location?.province === filterProvince.value)
  }

  return result
})

// 计算属性：分页后的摄像头
const paginatedCameras = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredCameras.value.slice(start, end)
})

// 计算属性：总页数
const totalPages = computed(() => {
  return Math.ceil(filteredCameras.value.length / pageSize.value)
})

// 计算属性：摄像头统计
const totalCameras = computed(() => cameras.value.length)
const onlineCameras = computed(() => cameras.value.filter(c => c.status === 'online').length)
const offlineCameras = computed(() => cameras.value.filter(c => c.status === 'offline').length)

// 加载摄像头列表
const loadCameras = async () => {
  loading.value = true
  error.value = ''

  try {
    const token = localStorage.getItem('token')
    const response = await fetch('http://114.246.204.135:8765/api/tums/cameras', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.ok) {
      const data = await response.json()
      // 转换API数据格式为前端期望的格式
      cameras.value = (data.cameras || []).map((cam: any) => ({
        _id: cam.camera_id,
        camera_id: cam.camera_id,
        camera_name: cam.name || cam.camera_id,
        model: cam.device_info?.model || '-',
        manufacturer: 'TP-Link',
        serial_number: cam.camera_id,
        status: cam.device_info?.status === '在线' ? 'online' : 'offline',
        location: {
          name: cam.project_info?.project_name || '-',
          province: cam.device_info?.province || '',
          city: cam.device_info?.city || ''
        },
        network: {
          type: 'IP',
          ip_address: cam.device_info?.ip || '-',
          port: cam.device_info?.port || '-'
        },
        installed_at: cam.created_at || '',
        last_online_at: cam.updated_at || ''
      }))
    } else {
      error.value = '加载摄像头列表失败'
    }
  } catch (e) {
    error.value = '网络错误,请稍后重试'
  } finally {
    loading.value = false
  }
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

// 查看摄像头详情
const viewCamera = (camera: any) => {
  selectedCamera.value = camera
  showDetailModal.value = true
}

// 控制摄像头 (PTZ)
const controlCamera = (camera: any) => {
  // TODO: 实现PTZ控制功能
  alert(`PTZ控制功能开发中...\n摄像头: ${camera.camera_name || camera.camera_id}`)
}

// 关闭模态框
const closeModal = () => {
  showDetailModal.value = false
  selectedCamera.value = null
}

// 挂载时加载数据
onMounted(() => {
  loadCameras()
})
</script>
