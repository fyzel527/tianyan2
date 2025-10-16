<template>
  <div class="min-h-screen bg-gray-50">
    <AppHeader />

    <div class="flex">
      <AppSidebar />

      <main class="flex-1 p-6">
        <div class="max-w-7xl mx-auto">
          <!-- 页面标题 -->
          <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">报表导出</h1>
            <p class="text-sm text-gray-500 mt-1">生成和导出各类统计报表</p>
          </div>

          <!-- 快速导出卡片 -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div class="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition">
              <div class="flex items-center justify-between mb-4">
                <div class="p-3 bg-blue-100 rounded-lg">
                  <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
              </div>
              <h3 class="text-lg font-semibold text-gray-900 mb-2">告警报表</h3>
              <p class="text-sm text-gray-600 mb-4">导出指定时间范围内的告警记录</p>
              <button
                @click="openExportModal('alarms')"
                class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                生成报表
              </button>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition">
              <div class="flex items-center justify-between mb-4">
                <div class="p-3 bg-green-100 rounded-lg">
                  <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
              <h3 class="text-lg font-semibold text-gray-900 mb-2">设备报表</h3>
              <p class="text-sm text-gray-600 mb-4">导出设备清单和状态统计</p>
              <button
                @click="openExportModal('cameras')"
                class="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                生成报表
              </button>
            </div>

            <div class="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition">
              <div class="flex items-center justify-between mb-4">
                <div class="p-3 bg-purple-100 rounded-lg">
                  <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
              <h3 class="text-lg font-semibold text-gray-900 mb-2">统计报表</h3>
              <p class="text-sm text-gray-600 mb-4">导出各类统计分析数据</p>
              <button
                @click="openExportModal('statistics')"
                class="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
              >
                生成报表
              </button>
            </div>
          </div>

          <!-- 报表历史 -->
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">导出历史</h3>

            <div v-if="exportHistory.length === 0" class="text-center py-8 text-gray-500">
              暂无导出记录
            </div>

            <div v-else class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">报表名称</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">时间范围</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">生成时间</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                    <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr v-for="item in exportHistory" :key="item.id" class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {{ item.name }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span
                        class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                        :class="getTypeBadge(item.type)"
                      >
                        {{ getTypeLabel(item.type) }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {{ item.timeRange }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {{ formatDate(item.createdAt) }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span
                        class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                        :class="getStatusBadge(item.status)"
                      >
                        {{ getStatusLabel(item.status) }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        v-if="item.status === 'completed'"
                        @click="downloadReport(item)"
                        class="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        下载
                      </button>
                      <button
                        @click="deleteReport(item)"
                        class="text-red-600 hover:text-red-900"
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- 导出模态框 -->
    <div v-if="showExportModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-bold text-gray-900">生成{{ getTypeLabel(exportType) }}</h2>
          <button @click="showExportModal = false" class="text-gray-400 hover:text-gray-600">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">报表名称</label>
            <input
              v-model="exportForm.name"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="请输入报表名称"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">时间范围</label>
            <select
              v-model="exportForm.timeRange"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="today">今日</option>
              <option value="7days">近7天</option>
              <option value="30days">近30天</option>
              <option value="90days">近90天</option>
              <option value="custom">自定义</option>
            </select>
          </div>

          <div v-if="exportForm.timeRange === 'custom'" class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">开始日期</label>
              <input
                v-model="exportForm.startDate"
                type="date"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">结束日期</label>
              <input
                v-model="exportForm.endDate"
                type="date"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">导出格式</label>
            <div class="grid grid-cols-3 gap-3">
              <button
                v-for="format in exportFormats"
                :key="format.value"
                @click="exportForm.format = format.value"
                :class="[
                  'px-4 py-2 border rounded-lg transition',
                  exportForm.format === format.value
                    ? 'border-blue-600 bg-blue-50 text-blue-600'
                    : 'border-gray-300 hover:border-gray-400'
                ]"
              >
                {{ format.label }}
              </button>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-3 mt-6">
          <button
            @click="showExportModal = false"
            class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          >
            取消
          </button>
          <button
            @click="generateReport"
            :disabled="generating"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {{ generating ? '生成中...' : '生成报表' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

// 模态框控制
const showExportModal = ref(false)
const exportType = ref('')
const generating = ref(false)

// 导出表单
const exportForm = ref({
  name: '',
  timeRange: '7days',
  startDate: '',
  endDate: '',
  format: 'xlsx'
})

// 导出格式
const exportFormats = [
  { label: 'Excel', value: 'xlsx' },
  { label: 'CSV', value: 'csv' },
  { label: 'PDF', value: 'pdf' }
]

// 导出历史
const exportHistory = ref<any[]>([])

// 打开导出模态框
const openExportModal = (type: string) => {
  exportType.value = type
  exportForm.value.name = `${getTypeLabel(type)}_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '')}`
  showExportModal.value = true
}

// 生成报表
const generateReport = async () => {
  generating.value = true

  try {
    // 模拟生成报表
    await new Promise(resolve => setTimeout(resolve, 2000))

    const newReport = {
      id: Date.now().toString(),
      name: exportForm.value.name,
      type: exportType.value,
      timeRange: getTimeRangeLabel(exportForm.value.timeRange),
      format: exportForm.value.format,
      status: 'completed',
      createdAt: new Date().toISOString()
    }

    exportHistory.value.unshift(newReport)
    saveHistory()

    showExportModal.value = false
    alert('报表生成成功!')
  } catch (e) {
    alert('报表生成失败')
  } finally {
    generating.value = false
  }
}

// 下载报表
const downloadReport = (report: any) => {
  alert(`下载报表: ${report.name}.${report.format}`)
  // 实际实现中这里会触发文件下载
}

// 删除报表
const deleteReport = (report: any) => {
  if (confirm(`确定删除报表 "${report.name}" 吗?`)) {
    exportHistory.value = exportHistory.value.filter(r => r.id !== report.id)
    saveHistory()
  }
}

// 保存历史记录
const saveHistory = () => {
  localStorage.setItem('export_history', JSON.stringify(exportHistory.value))
}

// 加载历史记录
const loadHistory = () => {
  const history = localStorage.getItem('export_history')
  if (history) {
    exportHistory.value = JSON.parse(history)
  }
}

// 工具函数
const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    alarms: '告警报表',
    cameras: '设备报表',
    statistics: '统计报表'
  }
  return labels[type] || type
}

const getTypeBadge = (type: string) => {
  const badges: Record<string, string> = {
    alarms: 'bg-blue-100 text-blue-800',
    cameras: 'bg-green-100 text-green-800',
    statistics: 'bg-purple-100 text-purple-800'
  }
  return badges[type] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: '生成中',
    completed: '已完成',
    failed: '失败'
  }
  return labels[status] || status
}

const getStatusBadge = (status: string) => {
  const badges: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800'
  }
  return badges[status] || 'bg-gray-100 text-gray-800'
}

const getTimeRangeLabel = (range: string) => {
  const labels: Record<string, string> = {
    today: '今日',
    '7days': '近7天',
    '30days': '近30天',
    '90days': '近90天',
    custom: '自定义'
  }
  return labels[range] || range
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

// 页面加载
onMounted(() => {
  loadHistory()
})
</script>
