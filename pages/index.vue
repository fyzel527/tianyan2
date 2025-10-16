<template>
  <div class="min-h-screen bg-gray-50">
    <AppHeader />

    <div class="flex">
      <AppSidebar />

      <main class="flex-1 p-6">
        <div class="max-w-7xl mx-auto">
          <!-- 页面标题 -->
          <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">智能监控概览</h1>
            <p class="text-sm text-gray-500 mt-1">实时监控系统运行状态和告警信息</p>
          </div>

          <!-- 未登录提示 -->
          <div v-if="!isLoggedIn" class="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center mb-6">
            <svg class="w-16 h-16 text-blue-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <h3 class="text-xl font-semibold text-gray-900 mb-2">需要登录</h3>
            <p class="text-gray-600 mb-4">请先登录以查看系统数据</p>
            <a
              href="/login"
              class="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              前往登录
            </a>
          </div>

          <!-- 核心指标卡片 -->
          <div v-else class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div class="bg-white rounded-lg shadow-sm p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">总设备数</p>
                  <p class="text-3xl font-bold text-gray-900 mt-2">{{ stats.totalCameras }}</p>
                </div>
                <div class="p-3 bg-blue-100 rounded-lg">
                  <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">在线设备</p>
                  <p class="text-3xl font-bold text-green-600 mt-2">{{ stats.onlineCameras }}</p>
                  <p class="text-xs text-gray-500 mt-1">在线率 {{ stats.onlineRate }}%</p>
                </div>
                <div class="p-3 bg-green-100 rounded-lg">
                  <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">今日告警</p>
                  <p class="text-3xl font-bold text-red-600 mt-2">{{ stats.todayAlarms }}</p>
                  <p class="text-xs text-gray-500 mt-1">待处理 {{ stats.pendingAlarms }}</p>
                </div>
                <div class="p-3 bg-red-100 rounded-lg">
                  <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">组织数量</p>
                  <p class="text-3xl font-bold text-purple-600 mt-2">{{ stats.totalOrgs }}</p>
                  <p class="text-xs text-gray-500 mt-1">{{ stats.activeOrgs }} 个活跃</p>
                </div>
                <div class="p-3 bg-purple-100 rounded-lg">
                  <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <!-- 快捷操作 -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <a
              href="/alarms"
              class="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition cursor-pointer"
            >
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="text-lg font-semibold text-gray-900 mb-2">告警管理</h3>
                  <p class="text-sm text-gray-600">查看和处理系统告警</p>
                </div>
                <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </a>

            <a
              href="/cameras"
              class="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition cursor-pointer"
            >
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="text-lg font-semibold text-gray-900 mb-2">设备监控</h3>
                  <p class="text-sm text-gray-600">管理和监控摄像头设备</p>
                </div>
                <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </a>

            <a
              href="/dashboard"
              class="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition cursor-pointer"
            >
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="text-lg font-semibold text-gray-900 mb-2">数据大屏</h3>
                  <p class="text-sm text-gray-600">查看实时监控大屏</p>
                </div>
                <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </a>
          </div>

          <!-- 最新告警列表 -->
          <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-gray-900">最新告警</h3>
              <a href="/alarms" class="text-sm text-blue-600 hover:text-blue-700">查看全部 →</a>
            </div>

            <div v-if="loading" class="text-center py-8 text-gray-500">
              <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p class="mt-2">加载中...</p>
            </div>

            <div v-else-if="recentAlarms.length === 0" class="text-center py-8 text-gray-500">
              暂无告警记录
            </div>

            <div v-else class="space-y-3">
              <div
                v-for="alarm in recentAlarms"
                :key="alarm._id"
                class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="w-2 h-2 rounded-full"
                    :class="getSeverityColor(alarm.alarm_level || alarm.severity)"
                  ></div>
                  <div>
                    <p class="text-sm font-medium text-gray-900">{{ alarm.alarm_title || alarm.alarm_type }}</p>
                    <p class="text-xs text-gray-500">{{ alarm.camera?.camera_name || alarm.camera_name }} · {{ formatTime(alarm.triggered_at || alarm.timestamp) }}</p>
                  </div>
                </div>
                <span
                  class="px-2 py-1 text-xs font-medium rounded"
                  :class="getStatusBadge(alarm.processing_workflow?.status || alarm.status)"
                >
                  {{ getStatusText(alarm.processing_workflow?.status || alarm.status) }}
                </span>
              </div>
            </div>
          </div>

          <!-- 设备状态统计 -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="bg-white rounded-lg shadow-sm p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">省份设备分布</h3>
              <div class="space-y-3">
                <div v-for="province in provinceStats" :key="province.name" class="flex items-center justify-between">
                  <span class="text-sm text-gray-700">{{ province.name }}</span>
                  <div class="flex items-center gap-2 flex-1 ml-4 max-w-xs">
                    <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        class="h-full bg-blue-500"
                        :style="{ width: (province.count / provinceStats[0].count * 100) + '%' }"
                      ></div>
                    </div>
                    <span class="text-sm font-medium text-gray-900 w-12 text-right">{{ province.count }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">告警级别分布</h3>
              <div class="space-y-3">
                <div v-for="level in alarmLevels" :key="level.name" class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <div
                      class="w-3 h-3 rounded-full"
                      :class="level.color"
                    ></div>
                    <span class="text-sm text-gray-700">{{ level.name }}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-medium text-gray-900">{{ level.count }}</span>
                    <span class="text-xs text-gray-500">({{ level.percentage }}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'

// 登录状态
const isLoggedIn = computed(() => {
  if (typeof window === 'undefined') return false
  return !!localStorage.getItem('token')
})

// 统计数据
const stats = ref({
  totalCameras: 0,
  onlineCameras: 0,
  onlineRate: 0,
  todayAlarms: 0,
  pendingAlarms: 0,
  totalOrgs: 0,
  activeOrgs: 0
})

// 最新告警
const recentAlarms = ref<any[]>([])
const loading = ref(true)

// 省份统计
const provinceStats = ref<any[]>([])

// 告警级别
const alarmLevels = ref<any[]>([])

// 加载数据
const loadData = async () => {
  loading.value = true

  try {
    const token = localStorage.getItem('token')

    // 构建请求头 - 只有token存在时才添加Authorization
    const headers: HeadersInit = {}
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    // 并行加载所有数据
    const [alarmsRes, camerasRes, orgsRes] = await Promise.all([
      fetch('http://114.246.204.135:8765/api/couchdb/alarms/_all_docs?include_docs=true', { headers }),
      fetch('http://114.246.204.135:8765/api/couchdb/cameras/_all_docs?include_docs=true', { headers }),
      fetch('http://114.246.204.135:8765/api/couchdb/organizations/_all_docs?include_docs=true', { headers })
    ])

    if (alarmsRes.ok && camerasRes.ok && orgsRes.ok) {
      const alarmsData = await alarmsRes.json()
      const camerasData = await camerasRes.json()
      const orgsData = await orgsRes.json()

      const alarms = alarmsData.rows
        .filter((row: any) => row.doc && row.doc.type === 'alarm')
        .map((row: any) => row.doc)

      const cameras = camerasData.rows
        .filter((row: any) => row.doc && row.doc.type === 'camera')
        .map((row: any) => row.doc)

      const orgs = orgsData.rows
        .filter((row: any) => row.doc && row.doc.type === 'organization')
        .map((row: any) => row.doc)

      // 更新统计
      stats.value.totalCameras = cameras.length
      stats.value.onlineCameras = cameras.filter((c: any) => c.status === 'online').length
      stats.value.onlineRate = stats.value.totalCameras > 0
        ? Math.round((stats.value.onlineCameras / stats.value.totalCameras) * 100)
        : 0

      // 今日告警
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const todayAlarms = alarms.filter((a: any) => {
        const timestamp = a.triggered_at || a.timestamp
        return timestamp && new Date(timestamp) >= today
      })
      stats.value.todayAlarms = todayAlarms.length
      stats.value.pendingAlarms = alarms.filter((a: any) => {
        const status = a.processing_workflow?.status || a.status
        return status === 'pending' || status === 'processing'
      }).length

      stats.value.totalOrgs = orgs.length
      stats.value.activeOrgs = orgs.length

      // 最新告警 (前5条)
      recentAlarms.value = alarms
        .sort((a: any, b: any) => {
          const aTime = new Date(a.triggered_at || a.timestamp).getTime()
          const bTime = new Date(b.triggered_at || b.timestamp).getTime()
          return bTime - aTime
        })
        .slice(0, 5)

      // 省份统计
      calculateProvinceStats(cameras)

      // 告警级别统计
      calculateAlarmLevels(alarms)
    }
  } catch (e) {
    console.error('加载数据失败:', e)
  } finally {
    loading.value = false
  }
}

// 计算省份统计
const calculateProvinceStats = (cameras: any[]) => {
  const provinceCount: Record<string, number> = {}
  cameras.forEach(camera => {
    // 尝试从多个可能的字段获取省份/地区信息
    const province = camera.province
      || camera.organization?.province_name
      || camera.device_info?.project_name
      || '未知地区'

    provinceCount[province] = (provinceCount[province] || 0) + 1
  })

  provinceStats.value = Object.entries(provinceCount)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
}

// 计算告警级别
const calculateAlarmLevels = (alarms: any[]) => {
  const levelCount: Record<string, number> = {}
  alarms.forEach(alarm => {
    // 使用alarm_level字段(CouchDB数据)或severity字段(API数据)
    const level = alarm.alarm_level || alarm.severity || 'low'
    levelCount[level] = (levelCount[level] || 0) + 1
  })

  const levelColors: Record<string, string> = {
    critical: 'bg-red-500',
    high: 'bg-orange-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-500'
  }

  const levelNames: Record<string, string> = {
    critical: '紧急',
    high: '高',
    medium: '中',
    low: '低'
  }

  const total = alarms.length

  alarmLevels.value = Object.entries(levelCount)
    .map(([level, count]) => ({
      name: levelNames[level] || level,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      color: levelColors[level] || 'bg-gray-500'
    }))
    .sort((a, b) => b.count - a.count) // 按数量降序排列
}

// 工具函数
const getSeverityColor = (severity: string) => {
  const colors: Record<string, string> = {
    critical: 'bg-red-500',
    high: 'bg-orange-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-500'
  }
  return colors[severity] || 'bg-gray-500'
}

const getStatusBadge = (status: string) => {
  const badges: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    investigating: 'bg-blue-100 text-blue-800',
    resolved: 'bg-green-100 text-green-800',
    false_alarm: 'bg-gray-100 text-gray-800',
    active: 'bg-red-100 text-red-800'
  }
  return badges[status] || 'bg-gray-100 text-gray-800'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    investigating: '处理中',
    resolved: '已解决',
    false_alarm: '误报',
    active: '活跃'
  }
  return texts[status] || status
}

const formatTime = (timestamp: string) => {
  if (!timestamp) return '-'
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}小时前`

  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 页面加载
onMounted(() => {
  // 只有登录后才加载数据
  if (isLoggedIn.value) {
    loadData()

    // 每30秒刷新一次数据
    setInterval(loadData, 30000)
  } else {
    loading.value = false
  }
})
</script>
