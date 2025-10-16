/**
 * 告警管理状态Store
 */

import { defineStore } from 'pinia'
import type { AlarmDocument } from '@/composables/useAlarmApi'

export type AlarmStatus = 'pending' | 'processing' | 'pending_review' | 'resolved' | 'closed' | 'archived'
export type AlarmLevel = 'high' | 'medium' | 'low'

interface AlarmStatistics {
  total: number
  high_priority: number
  medium_priority: number
  low_priority: number
  timeout: number
}

interface AlarmState {
  // 告警列表
  alarms: AlarmDocument[]
  // 当前选中的告警
  currentAlarm: AlarmDocument | null
  // 统计数据
  statistics: AlarmStatistics | null
  // 分页信息
  pagination: {
    total: number
    limit: number
    skip: number
    has_more: boolean
  }
  // 加载状态
  loading: boolean
  // 错误信息
  error: string | null
  // 筛选条件
  filters: {
    status?: AlarmStatus
    level?: AlarmLevel
    assignedToMe?: boolean
    dateRange?: [string, string]
  }
}

export const useAlarmStore = defineStore('alarm', {
  state: (): AlarmState => ({
    alarms: [],
    currentAlarm: null,
    statistics: null,
    pagination: {
      total: 0,
      limit: 50,
      skip: 0,
      has_more: false
    },
    loading: false,
    error: null,
    filters: {
      assignedToMe: false
    }
  }),

  getters: {
    /**
     * 待处理告警列表
     */
    pendingAlarms: (state) => {
      return state.alarms.filter(
        alarm => alarm.processing_workflow.status === 'pending'
      )
    },

    /**
     * 处理中告警列表
     */
    processingAlarms: (state) => {
      return state.alarms.filter(
        alarm => alarm.processing_workflow.status === 'processing'
      )
    },

    /**
     * 待审核告警列表
     */
    pendingReviewAlarms: (state) => {
      return state.alarms.filter(
        alarm => alarm.processing_workflow.status === 'pending_review'
      )
    },

    /**
     * 超时告警列表
     */
    timeoutAlarms: (state) => {
      const now = new Date()
      return state.alarms.filter(alarm => {
        const deadline = new Date(alarm.processing_workflow.sla_deadline)
        return deadline < now &&
               alarm.processing_workflow.status !== 'resolved' &&
               alarm.processing_workflow.status !== 'closed'
      })
    },

    /**
     * 高危告警数量
     */
    highPriorityCount: (state) => {
      return state.alarms.filter(a => a.alarm_level === 'high').length
    },

    /**
     * 中危告警数量
     */
    mediumPriorityCount: (state) => {
      return state.alarms.filter(a => a.alarm_level === 'medium').length
    },

    /**
     * 低危告警数量
     */
    lowPriorityCount: (state) => {
      return state.alarms.filter(a => a.alarm_level === 'low').length
    },

    /**
     * 是否有数据
     */
    hasData: (state) => state.alarms.length > 0,

    /**
     * 按级别分组的告警
     */
    alarmsByLevel: (state) => {
      const grouped: Record<AlarmLevel, AlarmDocument[]> = {
        high: [],
        medium: [],
        low: []
      }

      state.alarms.forEach(alarm => {
        grouped[alarm.alarm_level].push(alarm)
      })

      return grouped
    }
  },

  actions: {
    /**
     * 加载待处理告警
     */
    async loadPendingAlarms(params?: {
      limit?: number
      skip?: number
      assignedToMe?: boolean
    }) {
      this.loading = true
      this.error = null

      try {
        const { useAlarmApi } = await import('@/composables/useAlarmApi')
        const api = useAlarmApi()

        const response = await api.getPendingAlarms({
          limit: params?.limit || this.pagination.limit,
          skip: params?.skip || this.pagination.skip,
          assignedToMe: params?.assignedToMe ?? this.filters.assignedToMe
        })

        if (response.success && response.data) {
          this.alarms = response.data.alarms
          this.pagination = response.data.pagination
          this.statistics = response.data.statistics
        } else {
          throw new Error(response.message || '加载告警失败')
        }
      } catch (err: any) {
        this.error = err.message || '加载告警失败'
        console.error('加载告警失败:', err)
      } finally {
        this.loading = false
      }
    },

    /**
     * 加载告警详情
     */
    async loadAlarmDetail(alarmId: string) {
      this.loading = true
      this.error = null

      try {
        const { useAlarmApi } = await import('@/composables/useAlarmApi')
        const api = useAlarmApi()

        const response = await api.getAlarmDetail(alarmId)

        if (response.success && response.data) {
          this.currentAlarm = response.data
        } else {
          throw new Error(response.message || '加载告警详情失败')
        }
      } catch (err: any) {
        this.error = err.message || '加载告警详情失败'
        console.error('加载告警详情失败:', err)
      } finally {
        this.loading = false
      }
    },

    /**
     * 设置当前告警
     */
    setCurrentAlarm(alarm: AlarmDocument | null) {
      this.currentAlarm = alarm
    },

    /**
     * 更新告警(本地更新)
     */
    updateAlarm(alarmId: string, updates: Partial<AlarmDocument>) {
      const index = this.alarms.findIndex(a => a._id === alarmId)
      if (index !== -1) {
        this.alarms[index] = { ...this.alarms[index], ...updates }
      }

      if (this.currentAlarm?._id === alarmId) {
        this.currentAlarm = { ...this.currentAlarm, ...updates }
      }
    },

    /**
     * 删除告警(本地删除)
     */
    removeAlarm(alarmId: string) {
      const index = this.alarms.findIndex(a => a._id === alarmId)
      if (index !== -1) {
        this.alarms.splice(index, 1)
      }

      if (this.currentAlarm?._id === alarmId) {
        this.currentAlarm = null
      }
    },

    /**
     * 设置筛选条件
     */
    setFilters(filters: Partial<AlarmState['filters']>) {
      this.filters = { ...this.filters, ...filters }
    },

    /**
     * 重置筛选条件
     */
    resetFilters() {
      this.filters = {
        assignedToMe: false
      }
    },

    /**
     * 清空数据
     */
    clearData() {
      this.alarms = []
      this.currentAlarm = null
      this.statistics = null
      this.pagination = {
        total: 0,
        limit: 50,
        skip: 0,
        has_more: false
      }
      this.error = null
    },

    /**
     * 刷新当前列表
     */
    async refresh() {
      await this.loadPendingAlarms({
        limit: this.pagination.limit,
        skip: 0,
        assignedToMe: this.filters.assignedToMe
      })
    },

    /**
     * 加载下一页
     */
    async loadNextPage() {
      if (!this.pagination.has_more || this.loading) {
        return
      }

      await this.loadPendingAlarms({
        limit: this.pagination.limit,
        skip: this.pagination.skip + this.pagination.limit,
        assignedToMe: this.filters.assignedToMe
      })
    }
  }
})
