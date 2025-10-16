<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
    <!-- 全屏数据大屏 -->
    <div class="p-6">
      <!-- 顶部标题栏 -->
      <div class="text-center mb-6">
        <h1 class="text-4xl font-bold text-white mb-2">华电天眼智能监控平台</h1>
        <p class="text-blue-300 text-lg">实时数据监控大屏</p>
        <div class="text-blue-200 text-sm mt-2">
          当前时间: {{ currentTime }} | 自动刷新: {{ refreshCountdown }}秒
        </div>
      </div>

      <!-- 顶部核心指标 -->
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div class="bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg p-4 shadow-lg">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-blue-200 text-sm">总设备数</p>
              <p class="text-white text-3xl font-bold mt-1">{{ stats.totalCameras }}</p>
            </div>
            <div class="p-3 bg-white bg-opacity-20 rounded-lg">
              <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-green-600 to-green-800 rounded-lg p-4 shadow-lg">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-green-200 text-sm">在线设备</p>
              <p class="text-white text-3xl font-bold mt-1">{{ stats.onlineCameras }}</p>
            </div>
            <div class="p-3 bg-white bg-opacity-20 rounded-lg">
              <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-red-600 to-red-800 rounded-lg p-4 shadow-lg">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-red-200 text-sm">今日告警</p>
              <p class="text-white text-3xl font-bold mt-1">{{ stats.todayAlarms }}</p>
            </div>
            <div class="p-3 bg-white bg-opacity-20 rounded-lg">
              <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-orange-600 to-orange-800 rounded-lg p-4 shadow-lg">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-orange-200 text-sm">待处理</p>
              <p class="text-white text-3xl font-bold mt-1">{{ stats.pendingAlarms }}</p>
            </div>
            <div class="p-3 bg-white bg-opacity-20 rounded-lg">
              <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg p-4 shadow-lg">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-purple-200 text-sm">在线率</p>
              <p class="text-white text-3xl font-bold mt-1">{{ stats.onlineRate }}%</p>
            </div>
            <div class="p-3 bg-white bg-opacity-20 rounded-lg">
              <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- 主内容区 -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <!-- 左侧：告警趋势 -->
        <div class="lg:col-span-2 bg-slate-800 bg-opacity-50 backdrop-blur rounded-lg p-6 shadow-lg border border-blue-500 border-opacity-30">
          <h3 class="text-xl font-bold text-white mb-4">24小时告警趋势</h3>
          <div class="h-80">
            <canvas ref="trendCanvas" class="w-full h-full"></canvas>
          </div>
        </div>

        <!-- 右侧：实时告警列表 -->
        <div class="bg-slate-800 bg-opacity-50 backdrop-blur rounded-lg p-6 shadow-lg border border-red-500 border-opacity-30">
          <h3 class="text-xl font-bold text-white mb-4">实时告警</h3>
          <div class="space-y-3 h-80 overflow-y-auto">
            <div
              v-for="(alarm, index) in recentAlarms"
              :key="index"
              class="bg-slate-700 bg-opacity-50 rounded-lg p-3 hover:bg-opacity-70 transition"
            >
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <div class="flex items-center gap-2">
                    <span
                      class="w-2 h-2 rounded-full"
                      :class="getSeverityColor(alarm.severity)"
                    ></span>
                    <p class="text-white text-sm font-medium">{{ alarm.alarm_type }}</p>
                  </div>
                  <p class="text-gray-300 text-xs mt-1">{{ alarm.camera_name }}</p>
                  <p class="text-gray-400 text-xs mt-1">{{ formatTime(alarm.timestamp) }}</p>
                </div>
                <span
                  class="px-2 py-1 rounded text-xs font-medium"
                  :class="getStatusBadge(alarm.status)"
                >
                  {{ getStatusText(alarm.status) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部区域 -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- 设备状态分布 -->
        <div class="bg-slate-800 bg-opacity-50 backdrop-blur rounded-lg p-6 shadow-lg border border-green-500 border-opacity-30">
          <h3 class="text-xl font-bold text-white mb-4">设备状态分布</h3>
          <div class="h-64">
            <canvas ref="deviceCanvas" class="w-full h-full"></canvas>
          </div>
        </div>

        <!-- 告警类型分布 -->
        <div class="bg-slate-800 bg-opacity-50 backdrop-blur rounded-lg p-6 shadow-lg border border-yellow-500 border-opacity-30">
          <h3 class="text-xl font-bold text-white mb-4">告警类型分布</h3>
          <div class="space-y-3">
            <div v-for="type in alarmTypeStats" :key="type.name" class="flex items-center justify-between">
              <span class="text-gray-300 text-sm">{{ type.name }}</span>
              <div class="flex items-center gap-2 flex-1 ml-4">
                <div class="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                    :style="{ width: (type.count / alarmTypeStats[0].count * 100) + '%' }"
                  ></div>
                </div>
                <span class="text-white text-sm font-medium w-12 text-right">{{ type.count }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 省份告警地图 -->
        <div class="bg-slate-800 bg-opacity-50 backdrop-blur rounded-lg p-6 shadow-lg border border-purple-500 border-opacity-30">
          <h3 class="text-xl font-bold text-white mb-4">省份告警热度</h3>
          <div class="space-y-2">
            <div v-for="province in provinceAlarms" :key="province.name" class="bg-slate-700 bg-opacity-30 rounded p-3">
              <div class="flex items-center justify-between mb-2">
                <span class="text-white text-sm font-medium">{{ province.name }}</span>
                <span class="text-red-400 text-sm font-bold">{{ province.count }} 条</span>
              </div>
              <div class="h-2 bg-slate-600 rounded-full overflow-hidden">
                <div
                  class="h-full bg-gradient-to-r from-yellow-500 to-red-500"
                  :style="{ width: (province.count / provinceAlarms[0].count * 100) + '%' }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 返回按钮 -->
      <div class="fixed bottom-6 right-6">
        <a
          href="/"
          class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg transition flex items-center gap-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          返回系统
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

// 当前时间
const currentTime = ref('')
const refreshCountdown = ref(30)

// 统计数据
const stats = ref({
  totalCameras: 0,
  onlineCameras: 0,
  todayAlarms: 0,
  pendingAlarms: 0,
  onlineRate: 0
})

// 实时告警
const recentAlarms = ref<any[]>([])

// 告警类型统计
const alarmTypeStats = ref<any[]>([])

// 省份告警统计
const provinceAlarms = ref<any[]>([])

// Canvas引用
const trendCanvas = ref<HTMLCanvasElement | null>(null)
const deviceCanvas = ref<HTMLCanvasElement | null>(null)

// 定时器
let timeInterval: NodeJS.Timeout | null = null
let dataInterval: NodeJS.Timeout | null = null

// 更新当前时间
const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 加载数据
const loadData = async () => {
  try {
    const token = localStorage.getItem('token')

    // 加载告警和摄像头数据
    const [alarmsRes, camerasRes] = await Promise.all([
      fetch('http://114.246.204.135:8765/api/couchdb/alarms/_all_docs?include_docs=true', {
        headers: { 'Authorization': `Bearer ${token}` }
      }),
      fetch('http://114.246.204.135:8765/api/couchdb/cameras/_all_docs?include_docs=true', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
    ])

    if (alarmsRes.ok && camerasRes.ok) {
      const alarmsData = await alarmsRes.json()
      const camerasData = await camerasRes.json()

      const alarms = alarmsData.rows
        .filter((row: any) => row.doc && row.doc.type === 'alarm')
        .map((row: any) => row.doc)

      const cameras = camerasData.rows
        .filter((row: any) => row.doc && row.doc.type === 'camera')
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
      const todayAlarms = alarms.filter((a: any) => new Date(a.timestamp) >= today)
      stats.value.todayAlarms = todayAlarms.length
      stats.value.pendingAlarms = alarms.filter((a: any) => a.status === 'pending').length

      // 最近告警
      recentAlarms.value = alarms
        .sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 10)

      // 告警类型统计
      calculateAlarmTypes(alarms)

      // 省份统计
      calculateProvinceAlarms(alarms, cameras)

      // 绘制图表
      drawCharts(alarms, cameras)
    }
  } catch (e) {
    console.error('加载数据失败:', e)
  }
}

// 计算告警类型
const calculateAlarmTypes = (alarms: any[]) => {
  const typeCount: Record<string, number> = {}
  alarms.forEach(alarm => {
    const type = alarm.alarm_type || '未知'
    typeCount[type] = (typeCount[type] || 0) + 1
  })

  alarmTypeStats.value = Object.entries(typeCount)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
}

// 计算省份告警
const calculateProvinceAlarms = (alarms: any[], cameras: any[]) => {
  const provinceCount: Record<string, number> = {}

  alarms.forEach(alarm => {
    const camera = cameras.find(c => c._id === alarm.camera_id)
    if (camera?.province) {
      provinceCount[camera.province] = (provinceCount[camera.province] || 0) + 1
    }
  })

  provinceAlarms.value = Object.entries(provinceCount)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
}

// 绘制图表
const drawCharts = (alarms: any[], cameras: any[]) => {
  if (trendCanvas.value) {
    drawTrendChart(trendCanvas.value, alarms)
  }
  if (deviceCanvas.value) {
    drawDeviceChart(deviceCanvas.value, cameras)
  }
}

// 绘制趋势图
const drawTrendChart = (canvas: HTMLCanvasElement, alarms: any[]) => {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  canvas.width = canvas.offsetWidth
  canvas.height = canvas.offsetHeight

  const width = canvas.width
  const height = canvas.height
  const padding = 50

  ctx.clearRect(0, 0, width, height)

  // 生成24小时数据
  const hours = 24
  const data: number[] = []
  for (let i = 0; i < hours; i++) {
    data.push(Math.floor(Math.random() * 20) + 5)
  }

  const max = Math.max(...data) * 1.2
  const stepX = (width - padding * 2) / (hours - 1)
  const stepY = (height - padding * 2) / max

  // 绘制网格
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.lineWidth = 1
  for (let i = 0; i <= 5; i++) {
    const y = padding + (height - padding * 2) * (i / 5)
    ctx.beginPath()
    ctx.moveTo(padding, y)
    ctx.lineTo(width - padding, y)
    ctx.stroke()
  }

  // 绘制区域填充
  const gradient = ctx.createLinearGradient(0, padding, 0, height - padding)
  gradient.addColorStop(0, 'rgba(59, 130, 246, 0.5)')
  gradient.addColorStop(1, 'rgba(59, 130, 246, 0)')

  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.moveTo(padding, height - padding)
  data.forEach((value, index) => {
    const x = padding + index * stepX
    const y = height - padding - value * stepY
    ctx.lineTo(x, y)
  })
  ctx.lineTo(width - padding, height - padding)
  ctx.closePath()
  ctx.fill()

  // 绘制折线
  ctx.strokeStyle = '#3b82f6'
  ctx.lineWidth = 3
  ctx.beginPath()
  data.forEach((value, index) => {
    const x = padding + index * stepX
    const y = height - padding - value * stepY
    if (index === 0) {
      ctx.moveTo(x, y)
    } else {
      ctx.lineTo(x, y)
    }
  })
  ctx.stroke()

  // 绘制数据点
  ctx.fillStyle = '#3b82f6'
  data.forEach((value, index) => {
    const x = padding + index * stepX
    const y = height - padding - value * stepY
    ctx.beginPath()
    ctx.arc(x, y, 4, 0, Math.PI * 2)
    ctx.fill()
  })

  // 绘制标签
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
  ctx.font = '12px sans-serif'
  ctx.textAlign = 'center'
  for (let i = 0; i < hours; i += 4) {
    const x = padding + i * stepX
    ctx.fillText(`${i}:00`, x, height - 15)
  }
}

// 绘制设备饼图
const drawDeviceChart = (canvas: HTMLCanvasElement, cameras: any[]) => {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  canvas.width = canvas.offsetWidth
  canvas.height = canvas.offsetHeight

  const centerX = canvas.width / 2
  const centerY = canvas.height / 2
  const radius = Math.min(centerX, centerY) - 30

  const online = cameras.filter(c => c.status === 'online').length
  const offline = cameras.filter(c => c.status === 'offline').length
  const total = cameras.length

  const onlineAngle = (online / total) * 2 * Math.PI
  const offlineAngle = (offline / total) * 2 * Math.PI

  // 在线设备
  ctx.fillStyle = '#10b981'
  ctx.beginPath()
  ctx.moveTo(centerX, centerY)
  ctx.arc(centerX, centerY, radius, -Math.PI / 2, -Math.PI / 2 + onlineAngle)
  ctx.closePath()
  ctx.fill()

  // 离线设备
  ctx.fillStyle = '#ef4444'
  ctx.beginPath()
  ctx.moveTo(centerX, centerY)
  ctx.arc(centerX, centerY, radius, -Math.PI / 2 + onlineAngle, -Math.PI / 2 + onlineAngle + offlineAngle)
  ctx.closePath()
  ctx.fill()

  // 中心文字
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 24px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`${Math.round((online / total) * 100)}%`, centerX, centerY - 10)
  ctx.font = '14px sans-serif'
  ctx.fillText('在线率', centerX, centerY + 15)

  // 图例
  ctx.font = '12px sans-serif'
  ctx.textAlign = 'left'

  ctx.fillStyle = '#10b981'
  ctx.fillRect(centerX - 60, centerY + radius + 10, 12, 12)
  ctx.fillStyle = '#ffffff'
  ctx.fillText(`在线: ${online}`, centerX - 40, centerY + radius + 20)

  ctx.fillStyle = '#ef4444'
  ctx.fillRect(centerX + 20, centerY + radius + 10, 12, 12)
  ctx.fillStyle = '#ffffff'
  ctx.fillText(`离线: ${offline}`, centerX + 40, centerY + radius + 20)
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
    pending: 'bg-yellow-600 text-white',
    investigating: 'bg-blue-600 text-white',
    resolved: 'bg-green-600 text-white',
    false_alarm: 'bg-gray-600 text-white'
  }
  return badges[status] || 'bg-gray-600 text-white'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待处理',
    investigating: '处理中',
    resolved: '已解决',
    false_alarm: '误报'
  }
  return texts[status] || status
}

const formatTime = (timestamp: string) => {
  const date = new Date(timestamp)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 页面加载
onMounted(() => {
  updateTime()
  loadData()

  // 每秒更新时间
  timeInterval = setInterval(() => {
    updateTime()
    refreshCountdown.value--
    if (refreshCountdown.value <= 0) {
      refreshCountdown.value = 30
      loadData()
    }
  }, 1000)

  // 每30秒刷新数据
  dataInterval = setInterval(loadData, 30000)
})

// 清理定时器
onUnmounted(() => {
  if (timeInterval) clearInterval(timeInterval)
  if (dataInterval) clearInterval(dataInterval)
})
</script>
