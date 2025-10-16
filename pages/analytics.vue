<template>
  <div class="min-h-screen bg-gray-50">
    <AppHeader />

    <div class="flex">
      <AppSidebar />

      <main class="flex-1 p-6">
        <div class="max-w-7xl mx-auto">
          <!-- 页面标题 -->
          <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">数据分析</h1>
            <p class="text-sm text-gray-500 mt-1">告警趋势、设备统计和性能分析</p>
          </div>

          <!-- 时间范围选择器 -->
          <div class="bg-white rounded-lg shadow-sm p-4 mb-6">
            <div class="flex items-center gap-4">
              <label class="text-sm font-medium text-gray-700">时间范围:</label>
              <button
                v-for="range in timeRanges"
                :key="range.value"
                @click="selectedTimeRange = range.value"
                :class="[
                  'px-4 py-2 rounded-lg text-sm font-medium transition',
                  selectedTimeRange === range.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                ]"
              >
                {{ range.label }}
              </button>
            </div>
          </div>

          <!-- 核心指标卡片 -->
          <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div class="bg-white rounded-lg shadow-sm p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">总告警数</p>
                  <p class="text-3xl font-bold text-gray-900 mt-2">{{ stats.totalAlarms }}</p>
                  <p class="text-xs text-gray-500 mt-1">
                    <span :class="stats.alarmTrend >= 0 ? 'text-red-600' : 'text-green-600'">
                      {{ stats.alarmTrend >= 0 ? '↑' : '↓' }} {{ Math.abs(stats.alarmTrend) }}%
                    </span>
                    vs 上期
                  </p>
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
                  <p class="text-sm font-medium text-gray-600">待处理告警</p>
                  <p class="text-3xl font-bold text-orange-600 mt-2">{{ stats.pendingAlarms }}</p>
                  <p class="text-xs text-gray-500 mt-1">占总数 {{ stats.pendingRate }}%</p>
                </div>
                <div class="p-3 bg-orange-100 rounded-lg">
                  <svg class="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">设备在线率</p>
                  <p class="text-3xl font-bold text-green-600 mt-2">{{ stats.onlineRate }}%</p>
                  <p class="text-xs text-gray-500 mt-1">{{ stats.onlineCameras }}/{{ stats.totalCameras }} 在线</p>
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
                  <p class="text-sm font-medium text-gray-600">平均响应时间</p>
                  <p class="text-3xl font-bold text-blue-600 mt-2">{{ stats.avgResponseTime }}</p>
                  <p class="text-xs text-gray-500 mt-1">分钟</p>
                </div>
                <div class="p-3 bg-blue-100 rounded-lg">
                  <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <!-- 图表区域 -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <!-- 告警趋势图 -->
            <div class="bg-white rounded-lg shadow-sm p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">告警趋势</h3>
              <div class="h-64" ref="alarmTrendChart">
                <!-- 使用Canvas绘制简单图表 -->
                <canvas ref="trendCanvas" class="w-full h-full"></canvas>
              </div>
            </div>

            <!-- 告警类型分布 -->
            <div class="bg-white rounded-lg shadow-sm p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">告警类型分布</h3>
              <div class="h-64" ref="alarmTypeChart">
                <canvas ref="typeCanvas" class="w-full h-full"></canvas>
              </div>
            </div>
          </div>

          <!-- 省份告警统计 -->
          <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">省份告警统计</h3>
            <div class="overflow-x-auto">
              <table class="min-w-full">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">省份</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">告警数</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">设备数</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">在线率</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">告警率</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">趋势</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-200">
                  <tr v-for="(data, index) in provinceStats" :key="index" class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {{ data.province }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {{ data.alarmCount }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {{ data.cameraCount }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center">
                        <div class="flex-1 h-2 bg-gray-200 rounded-full mr-2" style="max-width: 100px;">
                          <div
                            class="h-2 rounded-full bg-green-500"
                            :style="{ width: data.onlineRate + '%' }"
                          ></div>
                        </div>
                        <span class="text-sm text-gray-900">{{ data.onlineRate }}%</span>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {{ data.alarmRate }}%
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span :class="data.trend >= 0 ? 'text-red-600' : 'text-green-600'">
                        {{ data.trend >= 0 ? '↑' : '↓' }} {{ Math.abs(data.trend) }}%
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 热门告警类型 -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="bg-white rounded-lg shadow-sm p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">热门告警类型 Top 5</h3>
              <div class="space-y-3">
                <div v-for="(type, index) in topAlarmTypes" :key="index" class="flex items-center justify-between">
                  <div class="flex items-center flex-1">
                    <span class="text-sm font-medium text-gray-900 w-6">{{ index + 1 }}.</span>
                    <span class="text-sm text-gray-700 ml-2">{{ type.name }}</span>
                  </div>
                  <div class="flex items-center">
                    <div class="w-32 h-2 bg-gray-200 rounded-full mr-2">
                      <div
                        class="h-2 rounded-full bg-blue-500"
                        :style="{ width: (type.count / topAlarmTypes[0].count * 100) + '%' }"
                      ></div>
                    </div>
                    <span class="text-sm font-medium text-gray-900 w-12 text-right">{{ type.count }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">告警级别分布</h3>
              <div class="space-y-3">
                <div v-for="level in alarmLevels" :key="level.name" class="flex items-center justify-between">
                  <div class="flex items-center">
                    <div
                      class="w-4 h-4 rounded-full mr-3"
                      :class="level.color"
                    ></div>
                    <span class="text-sm text-gray-700">{{ level.name }}</span>
                  </div>
                  <div class="flex items-center">
                    <span class="text-sm font-medium text-gray-900 mr-2">{{ level.count }}</span>
                    <span class="text-xs text-gray-500">({{ level.percentage }}%)</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">告警状态分布</h3>
              <div class="space-y-3">
                <div v-for="status in alarmStatuses" :key="status.name" class="flex items-center justify-between">
                  <div class="flex items-center">
                    <div
                      class="w-4 h-4 rounded-full mr-3"
                      :class="status.color"
                    ></div>
                    <span class="text-sm text-gray-700">{{ status.name }}</span>
                  </div>
                  <div class="flex items-center">
                    <span class="text-sm font-medium text-gray-900 mr-2">{{ status.count }}</span>
                    <span class="text-xs text-gray-500">({{ status.percentage }}%)</span>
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
import { ref, onMounted, computed, watch } from 'vue'

// 时间范围选择
const timeRanges = [
  { label: '今日', value: 'today' },
  { label: '近7天', value: '7days' },
  { label: '近30天', value: '30days' },
  { label: '近90天', value: '90days' }
]
const selectedTimeRange = ref('7days')

// 核心统计数据
const stats = ref({
  totalAlarms: 0,
  pendingAlarms: 0,
  pendingRate: 0,
  onlineRate: 0,
  onlineCameras: 0,
  totalCameras: 0,
  avgResponseTime: 0,
  alarmTrend: 0
})

// 省份统计
const provinceStats = ref<any[]>([])

// 热门告警类型
const topAlarmTypes = ref<any[]>([])

// 告警级别分布
const alarmLevels = ref<any[]>([])

// 告警状态分布
const alarmStatuses = ref<any[]>([])

// Canvas引用
const trendCanvas = ref<HTMLCanvasElement | null>(null)
const typeCanvas = ref<HTMLCanvasElement | null>(null)

// 加载统计数据
const loadStatistics = async () => {
  try {
    const token = localStorage.getItem('token')

    // 加载告警数据
    const alarmsResponse = await fetch('http://114.246.204.135:8765/api/couchdb/alarms/_all_docs?include_docs=true', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    // 加载摄像头数据
    const camerasResponse = await fetch('http://114.246.204.135:8765/api/couchdb/cameras/_all_docs?include_docs=true', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (alarmsResponse.ok && camerasResponse.ok) {
      const alarmsData = await alarmsResponse.json()
      const camerasData = await camerasResponse.json()

      const alarms = alarmsData.rows
        .filter((row: any) => row.doc && row.doc.type === 'alarm')
        .map((row: any) => row.doc)

      const cameras = camerasData.rows
        .filter((row: any) => row.doc && row.doc.type === 'camera')
        .map((row: any) => row.doc)

      // 计算核心指标
      stats.value.totalAlarms = alarms.length
      stats.value.pendingAlarms = alarms.filter((a: any) => a.status === 'pending').length
      stats.value.pendingRate = stats.value.totalAlarms > 0
        ? Math.round((stats.value.pendingAlarms / stats.value.totalAlarms) * 100)
        : 0

      stats.value.totalCameras = cameras.length
      stats.value.onlineCameras = cameras.filter((c: any) => c.status === 'online').length
      stats.value.onlineRate = stats.value.totalCameras > 0
        ? Math.round((stats.value.onlineCameras / stats.value.totalCameras) * 100)
        : 0

      stats.value.avgResponseTime = 15 // 模拟数据
      stats.value.alarmTrend = 12 // 模拟数据

      // 计算省份统计
      calculateProvinceStats(alarms, cameras)

      // 计算告警类型统计
      calculateAlarmTypes(alarms)

      // 计算告警级别和状态分布
      calculateAlarmDistribution(alarms)

      // 绘制图表
      drawCharts(alarms)
    }
  } catch (e) {
    console.error('加载统计数据失败:', e)
  }
}

// 计算省份统计
const calculateProvinceStats = (alarms: any[], cameras: any[]) => {
  const provinces = ['北京', '山东', '江苏', '广东', '四川', '河北', '浙江', '湖北']
  provinceStats.value = provinces.map(province => {
    const provinceCameras = cameras.filter(c => c.province === province)
    const provinceAlarms = alarms.filter(a => {
      const camera = cameras.find(c => c._id === a.camera_id)
      return camera?.province === province
    })

    const onlineCameras = provinceCameras.filter(c => c.status === 'online').length
    const onlineRate = provinceCameras.length > 0
      ? Math.round((onlineCameras / provinceCameras.length) * 100)
      : 0

    const alarmRate = provinceCameras.length > 0
      ? Math.round((provinceAlarms.length / provinceCameras.length) * 100)
      : 0

    return {
      province,
      alarmCount: provinceAlarms.length,
      cameraCount: provinceCameras.length,
      onlineRate,
      alarmRate,
      trend: Math.floor(Math.random() * 40) - 20 // 模拟趋势
    }
  }).sort((a, b) => b.alarmCount - a.alarmCount)
}

// 计算告警类型统计
const calculateAlarmTypes = (alarms: any[]) => {
  const typeCount: Record<string, number> = {}
  alarms.forEach(alarm => {
    const type = alarm.alarm_type || '未知'
    typeCount[type] = (typeCount[type] || 0) + 1
  })

  topAlarmTypes.value = Object.entries(typeCount)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
}

// 计算告警分布
const calculateAlarmDistribution = (alarms: any[]) => {
  // 告警级别
  const levelCount: Record<string, number> = {}
  alarms.forEach(alarm => {
    const level = alarm.severity || 'low'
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

  alarmLevels.value = Object.entries(levelCount).map(([level, count]) => ({
    name: levelNames[level] || level,
    count,
    percentage: Math.round((count / alarms.length) * 100),
    color: levelColors[level] || 'bg-gray-500'
  }))

  // 告警状态
  const statusCount: Record<string, number> = {}
  alarms.forEach(alarm => {
    const status = alarm.status || 'pending'
    statusCount[status] = (statusCount[status] || 0) + 1
  })

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-500',
    investigating: 'bg-blue-500',
    resolved: 'bg-green-500',
    false_alarm: 'bg-gray-500'
  }

  const statusNames: Record<string, string> = {
    pending: '待处理',
    investigating: '处理中',
    resolved: '已解决',
    false_alarm: '误报'
  }

  alarmStatuses.value = Object.entries(statusCount).map(([status, count]) => ({
    name: statusNames[status] || status,
    count,
    percentage: Math.round((count / alarms.length) * 100),
    color: statusColors[status] || 'bg-gray-500'
  }))
}

// 绘制图表
const drawCharts = (alarms: any[]) => {
  if (trendCanvas.value) {
    drawTrendChart(trendCanvas.value, alarms)
  }
  if (typeCanvas.value) {
    drawTypeChart(typeCanvas.value, alarms)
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
  const padding = 40

  // 清空画布
  ctx.clearRect(0, 0, width, height)

  // 生成模拟数据(最近7天)
  const days = 7
  const data: number[] = []
  for (let i = 0; i < days; i++) {
    data.push(Math.floor(Math.random() * 30) + 10)
  }

  const max = Math.max(...data)
  const stepX = (width - padding * 2) / (days - 1)
  const stepY = (height - padding * 2) / max

  // 绘制网格
  ctx.strokeStyle = '#e5e7eb'
  ctx.lineWidth = 1
  for (let i = 0; i <= 5; i++) {
    const y = padding + (height - padding * 2) * (i / 5)
    ctx.beginPath()
    ctx.moveTo(padding, y)
    ctx.lineTo(width - padding, y)
    ctx.stroke()
  }

  // 绘制折线
  ctx.strokeStyle = '#3b82f6'
  ctx.lineWidth = 2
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
  ctx.fillStyle = '#6b7280'
  ctx.font = '12px sans-serif'
  ctx.textAlign = 'center'
  data.forEach((value, index) => {
    const x = padding + index * stepX
    ctx.fillText(`${index + 1}日`, x, height - 10)
  })
}

// 绘制类型饼图
const drawTypeChart = (canvas: HTMLCanvasElement, alarms: any[]) => {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  canvas.width = canvas.offsetWidth
  canvas.height = canvas.offsetHeight

  const centerX = canvas.width / 2
  const centerY = canvas.height / 2
  const radius = Math.min(centerX, centerY) - 40

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']
  const total = topAlarmTypes.value.reduce((sum, type) => sum + type.count, 0)

  let currentAngle = -Math.PI / 2

  topAlarmTypes.value.forEach((type, index) => {
    const sliceAngle = (type.count / total) * 2 * Math.PI

    // 绘制扇形
    ctx.fillStyle = colors[index % colors.length]
    ctx.beginPath()
    ctx.moveTo(centerX, centerY)
    ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle)
    ctx.closePath()
    ctx.fill()

    // 绘制标签
    const labelAngle = currentAngle + sliceAngle / 2
    const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7)
    const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7)

    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 12px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`${Math.round((type.count / total) * 100)}%`, labelX, labelY)

    currentAngle += sliceAngle
  })
}

// 页面加载时获取数据
onMounted(() => {
  loadStatistics()
})

// 监听时间范围变化
watch(selectedTimeRange, () => {
  loadStatistics()
})
</script>
