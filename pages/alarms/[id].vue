<template>
  <div class="min-h-screen bg-gray-50 p-8">
    <div class="container mx-auto max-w-6xl">
      <button @click="$router.back()" class="mb-4 flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        返回告警列表
      </button>

      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="mt-4 text-gray-600">加载中...</p>
      </div>

      <div v-else-if="alarm" class="space-y-6">
        <div class="bg-white rounded-lg shadow-lg p-6">
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-3 mb-2">
                <span :class="getLevelBadge(alarm.alarm_level)" class="px-3 py-1 rounded-full text-sm font-semibold">
                  {{ getLevelText(alarm.alarm_level) }}
                </span>
                <span :class="getStatusBadge(alarm.processing_workflow?.status)" class="px-3 py-1 rounded-full text-sm">
                  {{ getStatusText(alarm.processing_workflow?.status) }}
                </span>
              </div>
              <h1 class="text-3xl font-bold text-gray-900 mb-2">
                {{ alarm.alarm_title || alarm.alarm_type }}
              </h1>
              <p class="text-gray-600">
                告警ID: {{ alarm.alarm_id }} | 触发时间: {{ formatTime(alarm.triggered_at) }}
              </p>
            </div>

            <div class="flex gap-2">
              <button @click="handleProcess" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                处理
              </button>
              <button @click="handleAssign" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                派发
              </button>
              <button @click="handleClose" class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition">
                关闭
              </button>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 space-y-6">
            <div class="bg-white rounded-lg shadow p-6">
              <h2 class="text-xl font-bold mb-3">告警描述</h2>
              <p class="text-gray-700">{{ alarm.alarm_description }}</p>
            </div>

            <div v-if="alarm.ai_detection" class="bg-white rounded-lg shadow p-6">
              <h2 class="text-xl font-bold mb-4">AI检测详情</h2>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <p class="text-sm text-gray-600">模型名称</p>
                  <p class="font-medium">{{ alarm.ai_detection.model_id || alarm.ai_detection.model_name }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">置信度</p>
                  <p class="font-medium text-blue-600">{{ (alarm.ai_detection.confidence * 100).toFixed(1) }}%</p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">检测时间</p>
                  <p class="font-medium">{{ formatTime(alarm.ai_detection.detection_time) }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">检测对象数</p>
                  <p class="font-medium">{{ alarm.ai_detection.detected_objects?.length || 0 }} 个</p>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow p-6">
              <h2 class="text-xl font-bold mb-4">摄像头信息</h2>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <p class="text-sm text-gray-600">摄像头名称</p>
                  <p class="font-medium">{{ alarm.camera?.camera_name }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">摄像头ID</p>
                  <p class="font-medium">{{ alarm.camera?.camera_id }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">IP地址</p>
                  <p class="font-medium">{{ alarm.camera?.camera_ip || alarm.camera?.ip_address }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">位置</p>
                  <p class="font-medium">{{ alarm.camera?.location }}</p>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow p-6">
              <h2 class="text-xl font-bold mb-4">处理流程</h2>
              <div class="relative pl-8 space-y-6">
                <div class="relative">
                  <div class="absolute left-[-1.5rem] top-1 w-3 h-3 bg-blue-600 rounded-full"></div>
                  <div class="absolute left-[-1.4rem] top-4 w-0.5 h-full bg-gray-200"></div>
                  <p class="font-medium text-gray-900">告警触发</p>
                  <p class="text-sm text-gray-600">{{ formatTime(alarm.triggered_at) }}</p>
                </div>

                <div v-if="alarm.processing_workflow?.assigned_to" class="relative">
                  <div class="absolute left-[-1.5rem] top-1 w-3 h-3 bg-green-600 rounded-full"></div>
                  <p class="font-medium text-gray-900">已派发</p>
                  <p class="text-sm text-gray-600">派发给: {{ alarm.processing_workflow.assigned_to }}</p>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow p-6">
              <h2 class="text-xl font-bold mb-4">备注和评论</h2>
              <textarea
                v-model="newComment"
                class="w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
                placeholder="添加备注..."
              ></textarea>
              <button @click="addComment" class="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                提交备注
              </button>

              <div class="mt-4 space-y-3">
                <div v-for="comment in comments" :key="comment.id" class="p-3 bg-gray-50 rounded-lg">
                  <div class="flex items-center justify-between mb-1">
                    <span class="font-medium text-gray-900">{{ comment.user }}</span>
                    <span class="text-xs text-gray-500">{{ formatTime(comment.timestamp) }}</span>
                  </div>
                  <p class="text-gray-700">{{ comment.content }}</p>
                </div>
                <div v-if="comments.length === 0" class="text-center text-gray-500 py-4">
                  暂无备注
                </div>
              </div>
            </div>
          </div>

          <div class="space-y-6">
            <div class="bg-white rounded-lg shadow p-6">
              <h2 class="text-lg font-bold mb-4">组织信息</h2>
              <div class="space-y-3">
                <div>
                  <p class="text-sm text-gray-600">组织名称</p>
                  <p class="font-medium">{{ alarm.organization?.org_name }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">省份</p>
                  <p class="font-medium">{{ alarm.organization?.province_name || alarm.organization?.province_code }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">组织ID</p>
                  <p class="font-medium text-sm break-all">{{ alarm.organization?.org_id }}</p>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow p-6">
              <h2 class="text-lg font-bold mb-4">处理信息</h2>
              <div class="space-y-3">
                <div>
                  <p class="text-sm text-gray-600">处理状态</p>
                  <p class="font-medium">{{ getStatusText(alarm.processing_workflow?.status) }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">负责人</p>
                  <p class="font-medium">{{ alarm.processing_workflow?.assigned_to || '未分配' }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">SLA截止时间</p>
                  <p class="font-medium">{{ formatTime(alarm.processing_workflow?.sla_deadline) }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">优先级</p>
                  <p class="font-medium">{{ alarm.processing_workflow?.priority || '正常' }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-20">
        <p class="text-gray-600">未找到告警信息</p>
        <button @click="$router.back()" class="mt-4 text-blue-600 hover:text-blue-700">
          返回告警列表
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const alarm = ref<any>(null)
const loading = ref(true)
const newComment = ref('')
const comments = ref<any[]>([])

const loadAlarmDetail = async () => {
  try {
    const alarmId = route.params.id
    const token = localStorage.getItem('token')

    const response = await fetch(`http://114.246.204.135:8765/api/couchdb/alarms/${alarmId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.ok) {
      alarm.value = await response.json()
      console.log('加载告警详情成功:', alarm.value)
    }
  } catch (error) {
    console.error('加载告警详情失败:', error)
  } finally {
    loading.value = false
  }
}

const getLevelBadge = (level: string) => {
  const badges: Record<string, string> = {
    critical: 'bg-red-100 text-red-800',
    high: 'bg-orange-100 text-orange-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-blue-100 text-blue-800'
  }
  return badges[level] || 'bg-gray-100 text-gray-800'
}

const getLevelText = (level: string) => {
  const texts: Record<string, string> = {
    critical: '紧急',
    high: '高危',
    medium: '中危',
    low: '低危'
  }
  return texts[level] || level
}

const getStatusBadge = (status: string) => {
  const badges: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    pending_review: 'bg-purple-100 text-purple-800',
    resolved: 'bg-green-100 text-green-800',
    closed: 'bg-gray-100 text-gray-800'
  }
  return badges[status] || 'bg-gray-100 text-gray-800'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    pending_review: '待审核',
    resolved: '已解决',
    closed: '已关闭'
  }
  return texts[status] || status
}

const formatTime = (timestamp: string) => {
  if (!timestamp) return '-'
  return new Date(timestamp).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const handleProcess = () => {
  alert('处理功能开发中...')
}

const handleAssign = () => {
  alert('派发功能开发中...')
}

const handleClose = () => {
  if (confirm('确定要关闭此告警吗?')) {
    alert('关闭功能开发中...')
  }
}

const addComment = () => {
  if (!newComment.value.trim()) return

  comments.value.unshift({
    id: Date.now(),
    user: '当前用户',
    content: newComment.value,
    timestamp: new Date().toISOString()
  })

  newComment.value = ''
}

onMounted(() => {
  loadAlarmDetail()
})
</script>

<style scoped>
.space-y-6 > * + * {
  margin-top: 1.5rem;
}
</style>
