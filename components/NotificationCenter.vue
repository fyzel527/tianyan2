<template>
  <div class="fixed top-4 right-4 z-50 w-96 max-h-screen overflow-hidden">
    <!-- 通知图标按钮 -->
    <button
      @click="togglePanel"
      class="mb-4 ml-auto flex items-center gap-2 bg-white shadow-lg rounded-full px-4 py-2 hover:shadow-xl transition-shadow"
    >
      <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
      <span v-if="unreadCount > 0" class="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
        {{ unreadCount > 99 ? '99+' : unreadCount }}
      </span>
    </button>

    <!-- 通知面板 -->
    <div
      v-show="isPanelOpen"
      class="bg-white rounded-lg shadow-xl overflow-hidden transition-all"
    >
      <!-- 面板头部 -->
      <div class="px-4 py-3 bg-blue-600 text-white flex items-center justify-between">
        <div class="flex items-center gap-2">
          <h3 class="font-semibold">通知中心</h3>
          <span
            :class="isConnected ? 'bg-green-400' : 'bg-red-400'"
            class="w-2 h-2 rounded-full animate-pulse"
          ></span>
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="markAllAsRead"
            class="text-sm hover:underline"
            v-if="unreadCount > 0"
          >
            全部已读
          </button>
          <button @click="togglePanel" class="text-white hover:text-gray-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- 通知列表 -->
      <div class="max-h-96 overflow-y-auto">
        <div v-if="notifications.length === 0" class="p-8 text-center text-gray-500">
          <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p>暂无通知</p>
        </div>

        <div
          v-for="notification in notifications"
          :key="notification.id"
          @click="handleNotificationClick(notification)"
          :class="[
            'border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors',
            !notification.read ? 'bg-blue-50' : ''
          ]"
        >
          <div class="flex items-start gap-3">
            <!-- 图标 -->
            <div
              :class="[
                'flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center',
                getNotificationStyle(notification.type).bgClass
              ]"
            >
              <span class="text-xl">{{ getNotificationStyle(notification.type).icon }}</span>
            </div>

            <!-- 内容 -->
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between">
                <h4 class="text-sm font-semibold text-gray-900">{{ notification.title }}</h4>
                <span
                  v-if="!notification.read"
                  class="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full"
                ></span>
              </div>
              <p class="text-sm text-gray-600 mt-1">{{ notification.message }}</p>
              <p class="text-xs text-gray-400 mt-2">{{ formatTime(notification.timestamp) }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 面板底部 -->
      <div class="px-4 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
        <button
          @click="clearNotifications"
          class="text-sm text-red-600 hover:text-red-700"
        >
          清空所有
        </button>
        <NuxtLink
          to="/alarms"
          class="text-sm text-blue-600 hover:text-blue-700"
        >
          查看全部告警 →
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useWebSocket } from '~/composables/useWebSocket'

const {
  isConnected,
  notifications,
  unreadCount,
  markAsRead,
  markAllAsRead,
  clearNotifications
} = useWebSocket()

const isPanelOpen = ref(false)

const togglePanel = () => {
  isPanelOpen.value = !isPanelOpen.value
}

const handleNotificationClick = (notification: any) => {
  markAsRead(notification.id)

  // 根据通知类型跳转到相应页面
  if (notification.type === 'alarm') {
    navigateTo('/alarms')
  }
}

const getNotificationStyle = (type: string) => {
  const styles = {
    alarm: {
      icon: '⚠️',
      bgClass: 'bg-red-100'
    },
    assigned: {
      icon: '📋',
      bgClass: 'bg-blue-100'
    },
    status_update: {
      icon: '🔄',
      bgClass: 'bg-yellow-100'
    },
    system: {
      icon: '🔔',
      bgClass: 'bg-gray-100'
    }
  }

  return styles[type] || styles.system
}

const formatTime = (timestamp: string) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`

  return date.toLocaleDateString('zh-CN')
}
</script>
