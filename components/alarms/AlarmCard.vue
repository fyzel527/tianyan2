<template>
  <n-card
    class="alarm-card"
    :class="{ 'border-red-500': isTimeout, 'border-l-4': true }"
    hoverable
  >
    <div class="flex items-start justify-between">
      <!-- 左侧内容 -->
      <div class="flex-1">
        <div class="flex items-center gap-3 mb-2">
          <!-- 告警级别 -->
          <n-tag :type="levelColors[alarm.alarm_level]" size="small">
            {{ levelTexts[alarm.alarm_level] }}
          </n-tag>

          <!-- 告警标题 -->
          <h3 class="text-lg font-semibold">{{ alarm.alarm_title }}</h3>

          <!-- 告警状态 -->
          <n-tag :type="statusColors[alarm.processing_workflow.status]" size="small">
            {{ statusTexts[alarm.processing_workflow.status] }}
          </n-tag>
        </div>

        <!-- 告警描述 -->
        <p class="text-gray-600 mb-3 line-clamp-2">
          {{ alarm.alarm_description }}
        </p>

        <!-- 元信息 -->
        <div class="flex flex-wrap gap-4 text-sm text-gray-500">
          <div class="flex items-center gap-1">
            <n-icon :component="Video" />
            <span>{{ alarm.camera.camera_name }}</span>
          </div>

          <div class="flex items-center gap-1">
            <n-icon :component="MapPin" />
            <span>{{ alarm.camera.location }}</span>
          </div>

          <div class="flex items-center gap-1">
            <n-icon :component="Clock" />
            <span>{{ formatDate(alarm.triggered_at) }}</span>
          </div>

          <div v-if="alarm.processing_workflow.assigned_to" class="flex items-center gap-1">
            <n-icon :component="User" />
            <span>已派发</span>
          </div>
        </div>
      </div>

      <!-- 右侧操作 -->
      <div class="flex flex-col items-end gap-3 ml-4">
        <!-- SLA状态 -->
        <div class="text-sm">
          <n-tag
            v-if="isTimeout"
            type="error"
            size="small"
          >
            <template #icon>
              <n-icon :component="AlertCircle" />
            </template>
            已超时
          </n-tag>
          <n-tag
            v-else-if="timeRemaining < 30"
            type="warning"
            size="small"
          >
            <template #icon>
              <n-icon :component="Clock" />
            </template>
            剩余 {{ timeRemaining }} 分钟
          </n-tag>
          <n-tag
            v-else
            type="default"
            size="small"
          >
            <template #icon>
              <n-icon :component="Clock" />
            </template>
            剩余 {{ timeRemaining }} 分钟
          </n-tag>
        </div>

        <!-- 操作按钮 -->
        <div class="flex gap-2">
          <n-button size="small" @click="handleViewDetail">
            <template #icon>
              <n-icon :component="Eye" />
            </template>
            查看
          </n-button>

          <n-button
            v-if="canAssign"
            size="small"
            type="primary"
            @click="handleAssign"
          >
            <template #icon>
              <n-icon :component="Send" />
            </template>
            派发
          </n-button>

          <n-button
            v-if="canResolve"
            size="small"
            type="success"
            @click="handleResolve"
          >
            <template #icon>
              <n-icon :component="Check" />
            </template>
            处理
          </n-button>
        </div>
      </div>
    </div>
  </n-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore, Permission } from '@/stores/auth'
import type { AlarmDocument } from '@/composables/useAlarmApi'
import {
  AlertCircle,
  Clock,
  Video,
  MapPin,
  User,
  Eye,
  Send,
  Check
} from '@vicons/tabler'

interface AlarmCardProps {
  alarm: AlarmDocument
}

const props = defineProps<AlarmCardProps>()
const emit = defineEmits<{
  viewDetail: [alarm: AlarmDocument]
  assign: [alarm: AlarmDocument]
  resolve: [alarm: AlarmDocument]
}>()

const authStore = useAuthStore()

// 告警级别配置
const levelColors = {
  high: 'error',
  medium: 'warning',
  low: 'default'
} as const

const levelTexts = {
  high: '高危',
  medium: '中危',
  low: '低危'
}

// 告警状态配置
const statusColors = {
  pending: 'warning',
  processing: 'info',
  pending_review: 'default',
  resolved: 'success',
  closed: 'default',
  archived: 'default'
} as const

const statusTexts = {
  pending: '待处理',
  processing: '处理中',
  pending_review: '待审核',
  resolved: '已解决',
  closed: '已关闭',
  archived: '已归档'
}

// SLA状态
const slaDeadline = computed(() => new Date(props.alarm.processing_workflow.sla_deadline))
const isTimeout = computed(() => slaDeadline.value < new Date())
const timeRemaining = computed(() =>
  Math.floor((slaDeadline.value.getTime() - Date.now()) / 60000)
)

// 权限检查
const canAssign = computed(() => {
  return authStore.hasAnyPermission(
    Permission.MANAGE_REGION_ALARMS,
    Permission.MANAGE_PROJECT_ALARMS
  ) && props.alarm.processing_workflow.status === 'pending'
})

const canResolve = computed(() => {
  return authStore.hasAnyPermission(
    Permission.HANDLE_PROJECT_ALARMS,
    Permission.MANAGE_PROJECT_ALARMS
  ) && (
    props.alarm.processing_workflow.status === 'pending' ||
    props.alarm.processing_workflow.status === 'processing'
  )
})

// 格式化日期
const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  // 小于1小时显示分钟
  if (diff < 3600000) {
    const minutes = Math.floor(diff / 60000)
    return `${minutes}分钟前`
  }

  // 小于24小时显示小时
  if (diff < 86400000) {
    const hours = Math.floor(diff / 3600000)
    return `${hours}小时前`
  }

  // 显示完整日期
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 事件处理
const handleViewDetail = () => {
  emit('viewDetail', props.alarm)
}

const handleAssign = () => {
  emit('assign', props.alarm)
}

const handleResolve = () => {
  emit('resolve', props.alarm)
}
</script>

<style scoped>
.alarm-card {
  transition: all 0.2s;
}

.alarm-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.border-red-500 {
  border-left-color: #ff4d4f !important;
}
</style>
