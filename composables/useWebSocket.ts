import { ref, onMounted, onUnmounted } from 'vue'

export interface WebSocketMessage {
  type: string
  data?: any
  message?: string
  timestamp: string
}

export interface NotificationMessage {
  id: string
  type: 'alarm' | 'assigned' | 'status_update' | 'system'
  title: string
  message: string
  data?: any
  timestamp: string
  read: boolean
}

export function useWebSocket(token?: string) {
  const ws = ref<WebSocket | null>(null)
  const isConnected = ref(false)
  const notifications = ref<NotificationMessage[]>([])
  const unreadCount = ref(0)

  const connect = (authToken?: string) => {
    const wsToken = authToken || token || 'test-token'
    const wsUrl = `ws://localhost:8765/ws/notifications?token=${wsToken}`

    try {
      ws.value = new WebSocket(wsUrl)

      ws.value.onopen = () => {
        console.log('✅ WebSocket连接成功')
        isConnected.value = true

        // 订阅告警和系统通知
        sendMessage({
          type: 'subscribe',
          notification_types: ['alarm', 'system']
        })
      }

      ws.value.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data)
          console.log('📨 收到WebSocket消息:', message)

          handleMessage(message)
        } catch (error) {
          console.error('❌ 解析WebSocket消息失败:', error)
        }
      }

      ws.value.onerror = (error) => {
        console.error('❌ WebSocket错误:', error)
        isConnected.value = false
      }

      ws.value.onclose = () => {
        console.log('🔌 WebSocket连接关闭')
        isConnected.value = false

        // 5秒后尝试重连
        setTimeout(() => {
          if (!isConnected.value) {
            console.log('🔄 尝试重新连接WebSocket...')
            connect(authToken)
          }
        }, 5000)
      }
    } catch (error) {
      console.error('❌ WebSocket连接失败:', error)
    }
  }

  const handleMessage = (message: WebSocketMessage) => {
    switch (message.type) {
      case 'connected':
      case 'connection_established':
        console.log('🔗 WebSocket连接已建立:', message)
        break

      case 'subscribed':
        console.log('✅ 已订阅通知:', message)
        break

      case 'alarm_notification':
      case 'new_alarm':
        // 新告警通知
        const alarmNotification: NotificationMessage = {
          id: `alarm_${Date.now()}`,
          type: 'alarm',
          title: '新告警',
          message: message.data?.alarm_title || '收到新的告警',
          data: message.data,
          timestamp: message.timestamp,
          read: false
        }
        notifications.value.unshift(alarmNotification)
        unreadCount.value++
        showBrowserNotification(alarmNotification)
        playNotificationSound()
        break

      case 'alarm_assigned':
        // 告警派发通知
        const assignedNotification: NotificationMessage = {
          id: `assigned_${Date.now()}`,
          type: 'assigned',
          title: '告警已派发',
          message: message.data?.message || '告警已分配给您',
          data: message.data,
          timestamp: message.timestamp,
          read: false
        }
        notifications.value.unshift(assignedNotification)
        unreadCount.value++
        showBrowserNotification(assignedNotification)
        break

      case 'alarm_status_update':
        // 状态更新通知
        const statusNotification: NotificationMessage = {
          id: `status_${Date.now()}`,
          type: 'status_update',
          title: '告警状态更新',
          message: message.data?.message || '告警状态已更新',
          data: message.data,
          timestamp: message.timestamp,
          read: false
        }
        notifications.value.unshift(statusNotification)
        unreadCount.value++
        break

      case 'pong':
        // 心跳响应
        console.log('💓 心跳响应')
        break

      default:
        console.log('🔔 未知消息类型:', message.type)
    }
  }

  const showBrowserNotification = (notification: NotificationMessage) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        tag: notification.id
      })
    }
  }

  const playNotificationSound = () => {
    // 播放通知音
    const audio = new Audio('/notification.mp3')
    audio.volume = 0.5
    audio.play().catch(err => console.log('音频播放失败:', err))
  }

  const sendMessage = (message: any) => {
    if (ws.value && isConnected.value) {
      ws.value.send(JSON.stringify(message))
    }
  }

  const sendPing = () => {
    sendMessage({ type: 'ping' })
  }

  const markAsRead = (notificationId: string) => {
    const notification = notifications.value.find(n => n.id === notificationId)
    if (notification && !notification.read) {
      notification.read = true
      unreadCount.value = Math.max(0, unreadCount.value - 1)
    }
  }

  const markAllAsRead = () => {
    notifications.value.forEach(n => n.read = true)
    unreadCount.value = 0
  }

  const clearNotifications = () => {
    notifications.value = []
    unreadCount.value = 0
  }

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }

  const disconnect = () => {
    if (ws.value) {
      ws.value.close()
      ws.value = null
      isConnected.value = false
    }
  }

  // 心跳机制
  let pingInterval: number | null = null
  const startHeartbeat = () => {
    pingInterval = window.setInterval(() => {
      if (isConnected.value) {
        sendPing()
      }
    }, 30000) // 每30秒发送一次心跳
  }

  const stopHeartbeat = () => {
    if (pingInterval) {
      clearInterval(pingInterval)
      pingInterval = null
    }
  }

  onMounted(() => {
    requestNotificationPermission()
    if (token) {
      connect()
      startHeartbeat()
    }
  })

  onUnmounted(() => {
    stopHeartbeat()
    disconnect()
  })

  return {
    ws,
    isConnected,
    notifications,
    unreadCount,
    connect,
    disconnect,
    sendMessage,
    markAsRead,
    markAllAsRead,
    clearNotifications
  }
}
