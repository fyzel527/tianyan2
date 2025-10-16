/**
 * 告警处理API组合式函数
 */

import { useAuthStore } from '@/stores/auth'
import type { UserRole } from '@/stores/auth'

export interface AlarmDocument {
  _id: string
  alarm_id: string
  alarm_type: string
  alarm_level: 'high' | 'medium' | 'low'
  alarm_title: string
  alarm_description: string
  triggered_at: string
  camera: {
    camera_id: string
    camera_name: string
    location: string
  }
  organization: {
    org_id: string
    org_name: string
    province_code: string
  }
  processing_workflow: {
    status: 'pending' | 'processing' | 'pending_review' | 'resolved' | 'closed' | 'archived'
    sla_deadline: string
    assigned_to?: string
    assigned_role?: UserRole
    assigned_by?: string
    assigned_at?: string
    resolution_time_seconds?: number
  }
  ai_detection?: {
    model_id: string
    confidence: number
    detected_objects: any[]
  }
  notification_records?: Array<{
    channel: 'in_app' | 'email' | 'sms' | 'tts'
    recipient_id: string
    recipient_name: string
    sent_at: string
    delivery_status: 'pending' | 'sent' | 'failed'
  }>
}

export interface PendingAlarmsResponse {
  success: boolean
  data: {
    alarms: AlarmDocument[]
    pagination: {
      total: number
      limit: number
      skip: number
      has_more: boolean
    }
    statistics: {
      total: number
      high_priority: number
      medium_priority: number
      low_priority: number
      timeout: number
    }
  }
  message?: string
}

export interface AssignAlarmRequest {
  alarmId: string
  assignedTo: string
  assignedRole: UserRole
  notifyChannels?: Array<'in_app' | 'email' | 'sms' | 'tts'>
}

export interface ResolveAlarmRequest {
  alarmId: string
  measuresTaken: string
  responsiblePerson: string
  evidenceImages?: string[]
  evidenceVideos?: string[]
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

/**
 * 告警API组合式函数
 */
export function useAlarmApi() {
  const authStore = useAuthStore()
  const config = useRuntimeConfig()

  // FastAPI中间件基础URL
  const API_BASE_URL = 'http://localhost:8765'

  // 获取请求头
  const getHeaders = () => {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authStore.token}`
    }
  }

  /**
   * 查询待处理告警列表
   */
  const getPendingAlarms = async (params?: {
    limit?: number
    skip?: number
    assignedToMe?: boolean
  }): Promise<PendingAlarmsResponse> => {
    const queryParams = new URLSearchParams()
    if (params?.limit) queryParams.set('limit', params.limit.toString())
    if (params?.skip) queryParams.set('skip', params.skip.toString())
    if (params?.assignedToMe) queryParams.set('assignedToMe', 'true')

    const response = await fetch(`${API_BASE_URL}/api/alarms/pending?${queryParams}`, {
      method: 'GET',
      headers: getHeaders()
    })

    if (!response.ok) {
      throw new Error('获取待处理告警失败')
    }

    return response.json()
  }

  /**
   * 派发告警
   */
  const assignAlarm = async (data: AssignAlarmRequest): Promise<ApiResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/alarms/assign`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || '派发告警失败')
    }

    return result
  }

  /**
   * 提交整改证据
   */
  const resolveAlarm = async (data: ResolveAlarmRequest): Promise<ApiResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/alarms/resolve`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || '提交整改证据失败')
    }

    return result
  }

  /**
   * 查询告警详情
   */
  const getAlarmDetail = async (alarmId: string): Promise<ApiResponse<AlarmDocument>> => {
    const response = await fetch(`${API_BASE_URL}/api/alarms/${alarmId}`, {
      method: 'GET',
      headers: getHeaders()
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || '获取告警详情失败')
    }

    return result
  }

  /**
   * 确认告警(标记为处理中)
   */
  const acknowledgeAlarm = async (alarmId: string): Promise<ApiResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/alarms/acknowledge`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ alarmId })
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || '确认告警失败')
    }

    return result
  }

  /**
   * 升级告警
   */
  const escalateAlarm = async (alarmId: string, reason: string): Promise<ApiResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/alarms/escalate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ alarmId, reason })
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || '升级告警失败')
    }

    return result
  }

  return {
    getPendingAlarms,
    assignAlarm,
    resolveAlarm,
    getAlarmDetail,
    acknowledgeAlarm,
    escalateAlarm
  }
}
