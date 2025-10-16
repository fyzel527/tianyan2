<template>
  <div class="min-h-screen bg-gray-50 p-8">
    <div class="container mx-auto">
      <!-- 页面标题 -->
      <div class="mb-6 flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">告警处置管理</h1>
          <p class="mt-2 text-sm text-gray-600">
            实时监控和处理项目现场的安全告警
          </p>
        </div>

        <!-- WebSocket连接状态 -->
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2">
            <div :class="isConnected ? 'bg-green-500' : 'bg-gray-400'" class="w-3 h-3 rounded-full animate-pulse"></div>
            <span class="text-sm text-gray-600">{{ isConnected ? '实时连接' : '离线' }}</span>
          </div>

          <!-- 通知图标 -->
          <div class="relative">
            <button class="relative p-2 rounded-full hover:bg-gray-100">
              <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span v-if="unreadCount > 0" class="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                {{ unreadCount > 99 ? '99+' : unreadCount }}
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- 统计卡片 -->
      <div v-if="statistics" class="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div class="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">待处理告警</p>
              <p class="text-3xl font-bold text-blue-600 mt-2">{{ statistics.total }}</p>
            </div>
            <div class="text-blue-600 text-4xl">⚠️</div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">高危告警</p>
              <p class="text-3xl font-bold text-red-600 mt-2">{{ statistics.high_priority }}</p>
            </div>
            <div class="text-red-600 text-4xl">🔴</div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">中危告警</p>
              <p class="text-3xl font-bold text-yellow-600 mt-2">{{ statistics.medium_priority }}</p>
            </div>
            <div class="text-yellow-600 text-4xl">🟡</div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">低危告警</p>
              <p class="text-3xl font-bold text-green-600 mt-2">{{ statistics.low_priority }}</p>
            </div>
            <div class="text-green-600 text-4xl">🟢</div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">超时告警</p>
              <p class="text-3xl font-bold text-red-600 mt-2">{{ statistics.timeout }}</p>
            </div>
            <div class="text-red-600 text-4xl">⏰</div>
          </div>
        </div>
      </div>

      <!-- 高级搜索面板 -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-bold text-lg">高级搜索</h3>
          <button
            @click="showAdvancedSearch = !showAdvancedSearch"
            class="text-blue-600 hover:text-blue-700 text-sm"
          >
            {{ showAdvancedSearch ? '收起 ▲' : '展开 ▼' }}
          </button>
        </div>

        <div v-if="showAdvancedSearch" class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <!-- 告警级别 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">告警级别</label>
            <select v-model="searchFilters.level" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">所有级别</option>
              <option value="critical">紧急</option>
              <option value="high">高危</option>
              <option value="medium">中危</option>
              <option value="low">低危</option>
            </select>
          </div>

          <!-- 处理状态 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">处理状态</label>
            <select v-model="searchFilters.status" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">所有状态</option>
              <option value="pending">待处理</option>
              <option value="processing">处理中</option>
              <option value="pending_review">待审核</option>
              <option value="resolved">已解决</option>
              <option value="closed">已关闭</option>
            </select>
          </div>

          <!-- 开始日期 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">开始日期</label>
            <input
              type="date"
              v-model="searchFilters.startDate"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
          </div>

          <!-- 结束日期 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">结束日期</label>
            <input
              type="date"
              v-model="searchFilters.endDate"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
          </div>

          <!-- 关键词搜索 -->
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-2">关键词</label>
            <input
              type="text"
              v-model="searchFilters.keyword"
              placeholder="搜索告警标题、描述..."
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
          </div>

          <!-- 按钮组 -->
          <div class="md:col-span-2 flex items-end gap-2">
            <button
              @click="applyFilters"
              class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              应用筛选
            </button>
            <button
              @click="resetFilters"
              class="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
            >
              重置
            </button>
          </div>
        </div>
      </div>

      <!-- 筛选栏 -->
      <div class="bg-white rounded-lg shadow p-4 mb-6">
        <div class="flex justify-between items-center">
          <div class="flex gap-4">
            <label class="flex items-center gap-2">
              <input
                type="checkbox"
                v-model="assignedToMe"
                @change="handleRefresh"
                class="rounded"
              >
              <span class="text-sm">只看分配给我的</span>
            </label>
          </div>

          <button
            @click="handleRefresh"
            :disabled="loading"
            class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {{ loading ? '加载中...' : '🔄 刷新' }}
          </button>
        </div>
      </div>

      <!-- 批量操作面板 -->
      <div v-if="selectedAlarmIds.length > 0" class="mb-4 p-4 bg-blue-50 rounded-lg shadow flex items-center justify-between">
        <span class="text-sm text-gray-700 font-medium">
          已选择 <span class="text-blue-600 font-bold">{{ selectedAlarmIds.length }}</span> 个告警
        </span>
        <div class="flex gap-2">
          <button @click="batchAssign" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
            批量派发
          </button>
          <button @click="batchClose" class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition">
            批量关闭
          </button>
          <button @click="clearSelection" class="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition">
            取消选择
          </button>
        </div>
      </div>

      <!-- 告警列表 -->
      <div class="space-y-4">
        <div v-if="loading && alarms.length === 0" class="text-center py-12">
          <div class="text-gray-500">加载中...</div>
        </div>

        <div v-else-if="(useFilters ? filteredAlarms : alarms).length === 0" class="text-center py-12">
          <div class="text-gray-500">{{ useFilters ? '没有符合条件的告警' : '暂无待处理告警' }}</div>
        </div>

        <!-- 告警卡片 -->
        <div
          v-for="alarm in (useFilters ? filteredAlarms : alarms)"
          :key="alarm._id"
          class="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6"
        >
          <div class="flex items-start gap-4">
            <!-- 复选框 -->
            <div class="pt-1">
              <input
                type="checkbox"
                :value="alarm._id"
                v-model="selectedAlarmIds"
                class="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              >
            </div>

            <div class="flex-1 flex items-start justify-between">
              <div class="flex-1">
              <!-- 标题和级别 -->
              <div class="flex items-center gap-3 mb-3">
                <span
                  class="px-3 py-1 rounded-full text-sm font-semibold"
                  :class="{
                    'bg-red-100 text-red-800': alarm.alarm_level === 'high',
                    'bg-yellow-100 text-yellow-800': alarm.alarm_level === 'medium',
                    'bg-green-100 text-green-800': alarm.alarm_level === 'low'
                  }"
                >
                  {{ getLevelText(alarm.alarm_level) }}
                </span>
                <span
                  class="px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-800"
                >
                  {{ getStatusText(alarm.processing_workflow.status) }}
                </span>
                <h3 class="text-lg font-bold text-gray-900">{{ alarm.alarm_title }}</h3>
              </div>

              <!-- 描述 -->
              <p class="text-gray-700 mb-3">{{ alarm.alarm_description }}</p>

              <!-- 详细信息 -->
              <div class="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                <div>
                  <span class="font-semibold">告警ID:</span> {{ alarm.alarm_id }}
                </div>
                <div>
                  <span class="font-semibold">触发时间:</span> {{ formatTime(alarm.triggered_at) }}
                </div>
                <div>
                  <span class="font-semibold">摄像头:</span> {{ alarm.camera.camera_name }}
                </div>
                <div>
                  <span class="font-semibold">位置:</span> {{ alarm.camera.location }}
                </div>
                <div>
                  <span class="font-semibold">组织:</span> {{ alarm.organization.org_name }}
                </div>
                <div v-if="alarm.processing_workflow.assigned_to">
                  <span class="font-semibold">负责人:</span> {{ alarm.processing_workflow.assigned_to }}
                </div>
              </div>

              <!-- AI检测信息 -->
              <div v-if="alarm.ai_detection" class="bg-gray-50 rounded p-3 text-sm">
                <div class="font-semibold text-gray-700 mb-1">AI检测结果:</div>
                <div class="text-gray-600">
                  模型: {{ alarm.ai_detection.model_id }} |
                  置信度: {{ (alarm.ai_detection.confidence * 100).toFixed(1) }}% |
                  检测对象: {{ alarm.ai_detection.detected_objects?.length || 0 }} 个
                </div>
              </div>
            </div>

            <!-- 操作按钮 -->
            <div class="ml-4 flex flex-col gap-2">
              <button
                class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm whitespace-nowrap"
                @click="viewDetail(alarm)"
              >
                查看详情
              </button>
              <button
                v-if="alarm.processing_workflow.status === 'pending'"
                class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm whitespace-nowrap"
                @click="assignAlarm(alarm)"
              >
                派发处理
              </button>
            </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div v-if="alarms.length > 0" class="mt-6 flex justify-center">
        <div class="flex gap-2">
          <button
            @click="prevPage"
            :disabled="currentPage <= 1"
            class="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
          >
            上一页
          </button>
          <span class="px-4 py-2">第 {{ currentPage }} 页</span>
          <button
            @click="nextPage"
            :disabled="!pagination.has_more"
            class="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
          >
            下一页
          </button>
        </div>
      </div>
    </div>

    <!-- 派发对话框 -->
    <div v-if="showAssignDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <!-- 对话框标题 -->
        <div class="px-6 py-4 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-bold text-gray-900">派发告警</h3>
            <button @click="showAssignDialog = false" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <!-- 告警信息 -->
        <div v-if="selectedAlarm" class="px-6 py-4 bg-gray-50 border-b">
          <div class="flex items-start gap-3">
            <span
              class="px-3 py-1 rounded-full text-sm font-semibold"
              :class="{
                'bg-red-100 text-red-800': selectedAlarm.alarm_level === 'high',
                'bg-yellow-100 text-yellow-800': selectedAlarm.alarm_level === 'medium',
                'bg-green-100 text-green-800': selectedAlarm.alarm_level === 'low'
              }"
            >
              {{ getLevelText(selectedAlarm.alarm_level) }}
            </span>
            <div class="flex-1">
              <h4 class="font-semibold text-gray-900">{{ selectedAlarm.alarm_title }}</h4>
              <p class="text-sm text-gray-600 mt-1">{{ selectedAlarm.alarm_description }}</p>
              <div class="mt-2 text-sm text-gray-500">
                <span class="mr-4">📍 {{ selectedAlarm.camera.location }}</span>
                <span>🕐 {{ formatTime(selectedAlarm.triggered_at) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 派发表单 -->
        <div class="px-6 py-4 space-y-4">
          <!-- 负责人选择 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              分配给 <span class="text-red-500">*</span>
            </label>
            <select
              v-model="assignForm.assignTo"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">请选择负责人</option>
              <option
                v-for="user in testUsers"
                :key="user.user_id"
                :value="user.user_id"
              >
                {{ user.real_name }} - {{ user.role }} ({{ user.email }})
              </option>
            </select>
          </div>

          <!-- 角色选择 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">分配角色</label>
            <select
              v-model="assignForm.assignRole"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="project_user">项目普通用户</option>
              <option value="project_admin">项目管理员</option>
              <option value="safety_officer">安全员</option>
              <option value="operator">操作员</option>
            </select>
          </div>

          <!-- 通知方式 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">通知方式</label>
            <div class="space-y-2">
              <label class="flex items-center">
                <input type="checkbox" v-model="assignForm.notifyMethod" value="in_app" class="rounded">
                <span class="ml-2 text-sm">应用内通知</span>
              </label>
              <label class="flex items-center">
                <input type="checkbox" v-model="assignForm.notifyMethod" value="email" class="rounded">
                <span class="ml-2 text-sm">邮件通知</span>
              </label>
              <label class="flex items-center">
                <input type="checkbox" v-model="assignForm.notifyMethod" value="sms" class="rounded">
                <span class="ml-2 text-sm">短信通知</span>
              </label>
              <label class="flex items-center">
                <input type="checkbox" v-model="assignForm.notifyMethod" value="tts" class="rounded">
                <span class="ml-2 text-sm">语音播报</span>
              </label>
            </div>
          </div>

          <!-- 优先级 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">处理优先级</label>
            <div class="flex gap-4">
              <label class="flex items-center">
                <input type="radio" v-model="assignForm.priority" value="urgent" class="text-blue-600">
                <span class="ml-2 text-sm">紧急</span>
              </label>
              <label class="flex items-center">
                <input type="radio" v-model="assignForm.priority" value="high" class="text-blue-600">
                <span class="ml-2 text-sm">高</span>
              </label>
              <label class="flex items-center">
                <input type="radio" v-model="assignForm.priority" value="normal" class="text-blue-600">
                <span class="ml-2 text-sm">正常</span>
              </label>
              <label class="flex items-center">
                <input type="radio" v-model="assignForm.priority" value="low" class="text-blue-600">
                <span class="ml-2 text-sm">低</span>
              </label>
            </div>
          </div>

          <!-- 备注 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">派发备注</label>
            <textarea
              v-model="assignForm.notes"
              rows="3"
              placeholder="请输入派发备注..."
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>
        </div>

        <!-- 对话框底部按钮 -->
        <div class="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            @click="showAssignDialog = false"
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
          >
            取消
          </button>
          <button
            @click="submitAssign"
            :disabled="!assignForm.assignTo"
            class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            确认派发
          </button>
        </div>
      </div>
    </div>

    <!-- 详情抽屉 (右侧滑出) -->
    <div v-if="showDetailDrawer" class="fixed inset-0 z-50">
      <!-- 背景遮罩 -->
      <div class="absolute inset-0 bg-black bg-opacity-50" @click="showDetailDrawer = false"></div>

      <!-- 抽屉主体 -->
      <div class="absolute right-0 top-0 h-full w-full max-w-3xl bg-white shadow-2xl overflow-y-auto">
        <!-- 抽屉头部 -->
        <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 class="text-2xl font-bold text-gray-900">告警详情</h2>
          <button @click="showDetailDrawer = false" class="text-gray-400 hover:text-gray-600">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div v-if="detailAlarm" class="p-6 space-y-6">
          <!-- 告警基本信息 -->
          <div class="bg-gray-50 rounded-lg p-6">
            <div class="flex items-start gap-4 mb-4">
              <span
                class="px-4 py-2 rounded-full text-sm font-bold"
                :class="{
                  'bg-red-100 text-red-800': detailAlarm.alarm_level === 'high',
                  'bg-yellow-100 text-yellow-800': detailAlarm.alarm_level === 'medium',
                  'bg-green-100 text-green-800': detailAlarm.alarm_level === 'low'
                }"
              >
                {{ getLevelText(detailAlarm.alarm_level) }}告警
              </span>
              <span class="px-4 py-2 rounded-full text-sm bg-gray-100 text-gray-800 font-semibold">
                {{ getStatusText(detailAlarm.processing_workflow.status) }}
              </span>
            </div>

            <h3 class="text-xl font-bold text-gray-900 mb-3">{{ detailAlarm.alarm_title }}</h3>
            <p class="text-gray-700 mb-4">{{ detailAlarm.alarm_description }}</p>

            <div class="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span class="text-gray-500">告警ID:</span>
                <span class="ml-2 font-semibold">{{ detailAlarm.alarm_id }}</span>
              </div>
              <div>
                <span class="text-gray-500">触发时间:</span>
                <span class="ml-2 font-semibold">{{ formatTime(detailAlarm.triggered_at) }}</span>
              </div>
              <div>
                <span class="text-gray-500">摄像头:</span>
                <span class="ml-2 font-semibold">{{ detailAlarm.camera.camera_name }}</span>
              </div>
              <div>
                <span class="text-gray-500">位置:</span>
                <span class="ml-2 font-semibold">{{ detailAlarm.camera.location }}</span>
              </div>
              <div>
                <span class="text-gray-500">组织:</span>
                <span class="ml-2 font-semibold">{{ detailAlarm.organization.org_name }}</span>
              </div>
              <div v-if="detailAlarm.processing_workflow.assigned_to">
                <span class="text-gray-500">负责人:</span>
                <span class="ml-2 font-semibold">{{ detailAlarm.processing_workflow.assigned_to }}</span>
              </div>
            </div>
          </div>

          <!-- AI检测结果 -->
          <div v-if="detailAlarm.ai_detection" class="border border-gray-200 rounded-lg p-6">
            <h4 class="text-lg font-bold text-gray-900 mb-4">AI检测结果</h4>
            <div class="space-y-3">
              <div class="flex justify-between">
                <span class="text-gray-600">检测模型:</span>
                <span class="font-semibold">{{ detailAlarm.ai_detection.model_id }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">置信度:</span>
                <span class="font-semibold text-blue-600">{{ (detailAlarm.ai_detection.confidence * 100).toFixed(1) }}%</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">检测对象数:</span>
                <span class="font-semibold">{{ detailAlarm.ai_detection.detected_objects.length }} 个</span>
              </div>
            </div>
          </div>

          <!-- 整改证据提交表单 (仅处理中状态显示) -->
          <div v-if="detailAlarm.processing_workflow.status === 'processing'" class="border-2 border-blue-200 rounded-lg p-6 bg-blue-50">
            <h4 class="text-lg font-bold text-gray-900 mb-4">📝 提交整改证据</h4>

            <!-- 整改措施 -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                整改措施 <span class="text-red-500">*</span>
              </label>
              <textarea
                v-model="resolveForm.measuresTaken"
                rows="4"
                placeholder="请详细描述采取的整改措施..."
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              ></textarea>
            </div>

            <!-- 责任人 -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                责任人 <span class="text-red-500">*</span>
              </label>
              <input
                v-model="resolveForm.responsiblePerson"
                type="text"
                placeholder="请输入责任人姓名"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
            </div>

            <!-- 证据图片上传 -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">证据图片</label>
              <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <div class="text-gray-500 mb-2">
                  <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </div>
                <p class="text-sm text-gray-600">点击上传或拖拽图片到此处</p>
                <p class="text-xs text-gray-500 mt-1">支持 JPG, PNG, 最大 10MB</p>
                <input type="file" accept="image/*" multiple class="hidden" @change="handleImageUpload">
              </div>
              <!-- 已上传图片列表 -->
              <div v-if="resolveForm.evidenceImages.length > 0" class="mt-3 flex flex-wrap gap-2">
                <div v-for="(img, idx) in resolveForm.evidenceImages" :key="idx" class="relative">
                  <img :src="img" class="w-20 h-20 object-cover rounded">
                  <button @click="resolveForm.evidenceImages.splice(idx, 1)" class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">×</button>
                </div>
              </div>
            </div>

            <!-- 提交按钮 -->
            <button
              @click="submitResolve"
              :disabled="!resolveForm.measuresTaken || !resolveForm.responsiblePerson"
              class="w-full px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              提交整改证据
            </button>
          </div>

          <!-- 整改证据查看 (待审核/已解决状态) -->
          <div v-else-if="detailAlarm.resolution_evidence" class="border border-gray-200 rounded-lg p-6">
            <h4 class="text-lg font-bold text-gray-900 mb-4">✅ 整改证据</h4>
            <div class="space-y-3">
              <div>
                <span class="text-gray-600">整改措施:</span>
                <p class="mt-1 text-gray-900">{{ detailAlarm.resolution_evidence.measures_taken }}</p>
              </div>
              <div>
                <span class="text-gray-600">责任人:</span>
                <span class="ml-2 font-semibold">{{ detailAlarm.resolution_evidence.responsible_person }}</span>
              </div>
              <div v-if="detailAlarm.resolution_evidence.evidence_images?.length">
                <span class="text-gray-600">证据图片:</span>
                <div class="mt-2 flex flex-wrap gap-2">
                  <img v-for="(img, idx) in detailAlarm.resolution_evidence.evidence_images" :key="idx" :src="img" class="w-24 h-24 object-cover rounded">
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useWebSocket } from '~/composables/useWebSocket'

// 类型定义
interface AlarmDocument {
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
    status: string
    sla_deadline: string
    assigned_to?: string
    assigned_role?: string
  }
  ai_detection?: {
    model_id: string
    confidence: number
    detected_objects: any[]
  }
}

// 状态
const alarms = ref<AlarmDocument[]>([])
const statistics = ref<any>(null)
const pagination = ref<any>({})
const loading = ref(false)
const assignedToMe = ref(false)
const currentPage = ref(1)
const limit = 20
const testUsers = ref<any[]>([])

// 批量操作状态
const selectedAlarmIds = ref<string[]>([])

// 高级搜索状态
const showAdvancedSearch = ref(false)
const searchFilters = ref({
  level: '',
  status: '',
  startDate: '',
  endDate: '',
  keyword: ''
})
const filteredAlarms = ref<AlarmDocument[]>([])
const useFilters = ref(false)

// 加载用户列表
const loadUsers = async () => {
  try {
    const response = await fetch('http://114.246.204.135:8765/api/couchdb/users/_design/users/_view/by_role?include_docs=true')
    const result = await response.json()

    if (result.rows) {
      testUsers.value = result.rows.map((row: any) => ({
        user_id: row.doc.user_id || row.doc._id,
        username: row.doc.username,
        real_name: row.doc.real_name || row.doc.username,
        role: row.doc.role,
        email: row.doc.email
      }))
      console.log('✅ 加载用户成功:', testUsers.value.length, '个')
    }
  } catch (error) {
    console.error('❌ 加载用户失败:', error)
  }
}

// 加载告警数据 - 直接从CouchDB读取
const loadData = async () => {
  loading.value = true

  try {
    // 方式1: 直接读取所有告警文档
    const response = await fetch('http://114.246.204.135:8765/api/couchdb/alarms/_all_docs?include_docs=true&limit=100')
    const result = await response.json()

    if (result.rows) {
      // 过滤掉设计文档
      const allAlarms = result.rows
        .filter((row: any) => !row.id.startsWith('_design/'))
        .map((row: any) => row.doc)

      console.log('✅ 从数据库加载告警成功:', allAlarms.length, '条')

      // 分页处理
      const skip = (currentPage.value - 1) * limit
      alarms.value = allAlarms.slice(skip, skip + limit)

      // 计算统计信息
      statistics.value = {
        total: allAlarms.length,
        high_priority: allAlarms.filter((a: any) => a.alarm_level === 'critical' || a.alarm_level === 'high').length,
        medium_priority: allAlarms.filter((a: any) => a.alarm_level === 'medium').length,
        low_priority: allAlarms.filter((a: any) => a.alarm_level === 'low').length,
        timeout: allAlarms.filter((a: any) => {
          const deadline = new Date(a.processing_workflow?.sla_deadline)
          return deadline < new Date() && !['resolved', 'closed'].includes(a.processing_workflow?.status)
        }).length
      }

      // 分页信息
      pagination.value = {
        current_page: currentPage.value,
        page_size: limit,
        total_items: allAlarms.length,
        total_pages: Math.ceil(allAlarms.length / limit),
        has_more: skip + limit < allAlarms.length
      }
    }
  } catch (error) {
    console.error('❌ 加载告警数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 刷新
const handleRefresh = () => {
  currentPage.value = 1
  loadData()
}

// 翻页
const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    loadData()
  }
}

const nextPage = () => {
  if (pagination.value.has_more) {
    currentPage.value++
    loadData()
  }
}

// 辅助函数
const getLevelText = (level: string) => {
  const map: any = {
    'high': '高危',
    'medium': '中危',
    'low': '低危'
  }
  return map[level] || level
}

const getStatusText = (status: string) => {
  const map: any = {
    'pending': '待处理',
    'processing': '处理中',
    'pending_review': '待审核',
    'resolved': '已解决',
    'closed': '已关闭'
  }
  return map[status] || status
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

// 详情抽屉相关
const showDetailDrawer = ref(false)
const detailAlarm = ref<AlarmDocument | null>(null)
const resolveForm = ref({
  measuresTaken: '',
  responsiblePerson: '',
  evidenceImages: [] as string[],
  evidenceVideos: [] as string[]
})

const viewDetail = (alarm: AlarmDocument) => {
  // 跳转到详情页面
  window.location.href = `/alarms/${alarm._id}`
}

// 派发相关状态
const showAssignDialog = ref(false)
const selectedAlarm = ref<AlarmDocument | null>(null)
const assignForm = ref({
  assignTo: '',
  assignRole: 'project_user',
  notifyMethod: [] as string[],
  priority: 'normal',
  notes: ''
})

const assignAlarm = (alarm: AlarmDocument) => {
  selectedAlarm.value = alarm
  showAssignDialog.value = true
  // 重置表单
  assignForm.value = {
    assignTo: '',
    assignRole: 'project_user',
    notifyMethod: ['in_app'],
    priority: 'normal',
    notes: ''
  }
}

// 图片上传处理
const handleImageUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (!files) return

  // 模拟上传 - 实际应上传到服务器
  Array.from(files).forEach(file => {
    const reader = new FileReader()
    reader.onload = (e) => {
      if (e.target?.result) {
        resolveForm.value.evidenceImages.push(e.target.result as string)
      }
    }
    reader.readAsDataURL(file)
  })
}

// 提交整改证据
const submitResolve = async () => {
  if (!detailAlarm.value || !resolveForm.value.measuresTaken || !resolveForm.value.responsiblePerson) {
    return
  }

  try {
    const response = await fetch('http://114.246.204.135:8765/api/alarms/resolve', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        alarm_id: detailAlarm.value._id,
        measures_taken: resolveForm.value.measuresTaken,
        responsible_person: resolveForm.value.responsiblePerson,
        evidence_images: resolveForm.value.evidenceImages,
        evidence_videos: resolveForm.value.evidenceVideos
      })
    })

    const result = await response.json()

    if (result.success) {
      alert('整改证据提交成功,等待审核！')
      showDetailDrawer.value = false
      detailAlarm.value = null
      // 刷新列表
      loadData()
    } else {
      alert('提交失败: ' + (result.error || '未知错误'))
    }
  } catch (error) {
    console.error('提交证据失败:', error)
    alert('提交失败: ' + error)
  }
}

// 提交派发
const submitAssign = async () => {
  if (!selectedAlarm.value || !assignForm.value.assignTo) {
    return
  }

  try {
    const response = await fetch('http://114.246.204.135:8765/api/alarms/assign', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        alarm_id: selectedAlarm.value._id,
        assigned_to: assignForm.value.assignTo,
        assigned_role: assignForm.value.assignRole,
        notify_channels: assignForm.value.notifyMethod
      })
    })

    const result = await response.json()

    if (result.success) {
      alert('派发成功！')
      showAssignDialog.value = false
      selectedAlarm.value = null
      // 刷新列表
      loadData()
    } else {
      alert('派发失败: ' + (result.error || '未知错误'))
    }
  } catch (error) {
    console.error('派发失败:', error)
    alert('派发失败: ' + error)
  }
}

// 高级搜索方法
const applyFilters = () => {
  useFilters.value = true
  let result = [...alarms.value]

  // 级别筛选
  if (searchFilters.value.level) {
    result = result.filter(a => a.alarm_level === searchFilters.value.level)
  }

  // 状态筛选
  if (searchFilters.value.status) {
    result = result.filter(a => a.processing_workflow?.status === searchFilters.value.status)
  }

  // 日期筛选
  if (searchFilters.value.startDate) {
    const startDate = new Date(searchFilters.value.startDate)
    result = result.filter(a => new Date(a.triggered_at) >= startDate)
  }

  if (searchFilters.value.endDate) {
    const endDate = new Date(searchFilters.value.endDate)
    endDate.setHours(23, 59, 59, 999) // 包含当天结束
    result = result.filter(a => new Date(a.triggered_at) <= endDate)
  }

  // 关键词筛选
  if (searchFilters.value.keyword) {
    const keyword = searchFilters.value.keyword.toLowerCase()
    result = result.filter(a =>
      a.alarm_title?.toLowerCase().includes(keyword) ||
      a.alarm_description?.toLowerCase().includes(keyword) ||
      a.alarm_type?.toLowerCase().includes(keyword)
    )
  }

  filteredAlarms.value = result
  console.log(`✅ 应用筛选: ${result.length}/${alarms.value.length} 条告警`)
}

const resetFilters = () => {
  searchFilters.value = {
    level: '',
    status: '',
    startDate: '',
    endDate: '',
    keyword: ''
  }
  useFilters.value = false
  filteredAlarms.value = []
  console.log('✅ 重置筛选')
}

// 批量操作方法
const clearSelection = () => {
  selectedAlarmIds.value = []
}

const batchAssign = async () => {
  if (selectedAlarmIds.value.length === 0) {
    alert('请先选择要派发的告警')
    return
  }

  // 简化版批量派发 - 实际应该打开派发对话框
  const assignTo = prompt(`批量派发 ${selectedAlarmIds.value.length} 个告警,请输入负责人ID:`)
  if (!assignTo) return

  try {
    const promises = selectedAlarmIds.value.map(alarmId =>
      fetch('http://114.246.204.135:8765/api/alarms/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alarm_id: alarmId,
          assigned_to: assignTo,
          assigned_role: 'project_user',
          notify_channels: ['in_app']
        })
      })
    )

    await Promise.all(promises)
    alert('批量派发成功!')
    clearSelection()
    loadData()
  } catch (error) {
    console.error('批量派发失败:', error)
    alert('批量派发失败: ' + error)
  }
}

const batchClose = async () => {
  if (selectedAlarmIds.value.length === 0) {
    alert('请先选择要关闭的告警')
    return
  }

  if (!confirm(`确定要关闭 ${selectedAlarmIds.value.length} 个告警吗?`)) {
    return
  }

  alert('批量关闭功能开发中...')
  // TODO: 实现批量关闭API
  clearSelection()
}

// WebSocket实时通知
const { isConnected, notifications, unreadCount, connect: wsConnect } = useWebSocket()

// 初始化
onMounted(async () => {
  await loadUsers()  // 先加载用户列表
  await loadData()   // 再加载告警数据

  // 连接WebSocket (使用测试token)
  wsConnect('test-token-for-demo')
})
</script>

<style scoped>
.space-y-4 > * + * {
  margin-top: 1rem;
}
</style>
