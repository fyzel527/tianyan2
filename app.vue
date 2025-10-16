<template>
  <div>
    <NuxtPage />
    <!-- 全局通知中心 -->
    <NotificationCenter />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useWebSocket } from '~/composables/useWebSocket'

useHead({
  titleTemplate: '%s - 华电天眼智能监控平台',
  htmlAttrs: {
    lang: 'zh-CN'
  }
})

// 初始化全局WebSocket连接
const { connect } = useWebSocket()

onMounted(() => {
  // 从localStorage获取token
  const token = localStorage.getItem('token')
  if (token) {
    connect(token)
  }
})
</script>
