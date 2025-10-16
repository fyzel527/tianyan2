<template>
  <div class="p-8">
    <h1 class="text-2xl font-bold mb-4">数据库数据测试页面</h1>

    <div v-if="loading" class="text-gray-600">加载中...</div>

    <div v-else>
      <!-- 用户数据 -->
      <div class="mb-8">
        <h2 class="text-xl font-bold mb-2">用户数据 ({{ users.length }} 个)</h2>
        <div class="bg-white p-4 rounded shadow">
          <div v-for="user in users.slice(0, 5)" :key="user.user_id" class="border-b py-2">
            {{ user.real_name }} - {{ user.role }} ({{ user.email }})
          </div>
        </div>
      </div>

      <!-- 告警数据 -->
      <div>
        <h2 class="text-xl font-bold mb-2">告警数据 ({{ alarms.length }} 条)</h2>
        <div class="bg-white p-4 rounded shadow">
          <div v-for="alarm in alarms.slice(0, 5)" :key="alarm._id" class="border-b py-2">
            <div class="font-bold">{{ alarm.alarm_title }}</div>
            <div class="text-sm text-gray-600">
              级别: {{ alarm.alarm_level }} | 状态: {{ alarm.processing_workflow?.status }}
            </div>
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="mt-8 bg-blue-50 p-4 rounded">
        <h3 class="font-bold mb-2">数据统计</h3>
        <p>用户总数: {{ users.length }}</p>
        <p>告警总数: {{ alarms.length }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const loading = ref(true)
const users = ref<any[]>([])
const alarms = ref<any[]>([])

const loadData = async () => {
  loading.value = true

  try {
    // 加载用户
    const usersResp = await fetch('http://114.246.204.135:8765/api/couchdb/users/_design/users/_view/by_role?include_docs=true')
    const usersData = await usersResp.json()

    if (usersData.rows) {
      users.value = usersData.rows
        .filter((row: any) => !row.id.startsWith('_design/'))
        .map((row: any) => row.doc)
      console.log('✅ 加载用户成功:', users.value.length, '个')
    }

    // 加载告警
    const alarmsResp = await fetch('http://114.246.204.135:8765/api/couchdb/alarms/_all_docs?include_docs=true&limit=100')
    const alarmsData = await alarmsResp.json()

    if (alarmsData.rows) {
      alarms.value = alarmsData.rows
        .filter((row: any) => !row.id.startsWith('_design/'))
        .map((row: any) => row.doc)
      console.log('✅ 加载告警成功:', alarms.value.length, '条')
    }

  } catch (error) {
    console.error('❌ 加载数据失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>
