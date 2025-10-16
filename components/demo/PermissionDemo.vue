<template>
  <Card>
    <CardHeader>
      <h3 class="text-lg font-semibold">权限管理演示</h3>
    </CardHeader>
    <CardContent class="space-y-4">
      <!-- 当前角色选择 -->
      <div class="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
        <span class="font-medium">当前角色:</span>
        <div class="flex gap-2">
          <button
            v-for="role in roles"
            :key="role.id"
            @click="switchRole(role.id)"
            :class="[
              'px-4 py-2 rounded transition-colors',
              currentRole === role.id
                ? 'bg-blue-500 text-white'
                : 'bg-white border hover:bg-gray-100'
            ]"
          >
            {{ role.name }}
          </button>
        </div>
      </div>

      <!-- 权限展示 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="permission in permissions"
          :key="permission.key"
          :class="[
            'p-4 rounded-lg border-2 transition-all',
            hasPermission(permission.key)
              ? 'border-green-500 bg-green-50'
              : 'border-gray-300 bg-gray-50 opacity-60'
          ]"
        >
          <div class="flex items-start gap-3">
            <div :class="[
              'w-8 h-8 rounded-full flex items-center justify-center text-lg',
              hasPermission(permission.key) ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
            ]">
              {{ hasPermission(permission.key) ? '✓' : '✗' }}
            </div>
            <div class="flex-1">
              <h4 class="font-medium mb-1">{{ permission.name }}</h4>
              <p class="text-sm text-gray-600">{{ permission.description }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 操作演示 -->
      <div class="space-y-3">
        <h4 class="font-semibold text-base">功能操作测试</h4>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button
            @click="testAction('view')"
            :disabled="!hasPermission('view')"
            :class="[
              'px-4 py-2 rounded transition-colors',
              hasPermission('view')
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            ]"
          >
            查看数据
          </button>
          <button
            @click="testAction('edit')"
            :disabled="!hasPermission('edit')"
            :class="[
              'px-4 py-2 rounded transition-colors',
              hasPermission('edit')
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            ]"
          >
            编辑数据
          </button>
          <button
            @click="testAction('delete')"
            :disabled="!hasPermission('delete')"
            :class="[
              'px-4 py-2 rounded transition-colors',
              hasPermission('delete')
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            ]"
          >
            删除数据
          </button>
          <button
            @click="testAction('export')"
            :disabled="!hasPermission('export')"
            :class="[
              'px-4 py-2 rounded transition-colors',
              hasPermission('export')
                ? 'bg-purple-500 text-white hover:bg-purple-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            ]"
          >
            导出报表
          </button>
        </div>
      </div>

      <!-- 操作日志 -->
      <div v-if="actionLog.length > 0" class="p-4 bg-gray-50 rounded-lg">
        <h4 class="font-semibold mb-2">操作日志</h4>
        <div class="space-y-1 max-h-32 overflow-y-auto">
          <div
            v-for="(log, index) in actionLog"
            :key="index"
            :class="[
              'text-sm p-2 rounded',
              log.success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            ]"
          >
            {{ log.message }}
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface Role {
  id: string
  name: string
  permissions: string[]
}

interface Permission {
  key: string
  name: string
  description: string
}

interface ActionLog {
  message: string
  success: boolean
  timestamp: number
}

const currentRole = ref<string>('viewer')
const actionLog = ref<ActionLog[]>([])

const roles: Role[] = [
  {
    id: 'viewer',
    name: '访客',
    permissions: ['view']
  },
  {
    id: 'operator',
    name: '操作员',
    permissions: ['view', 'edit']
  },
  {
    id: 'admin',
    name: '管理员',
    permissions: ['view', 'edit', 'delete', 'export', 'manage_users', 'system_config']
  }
]

const permissions: Permission[] = [
  { key: 'view', name: '查看权限', description: '可以查看所有数据和报表' },
  { key: 'edit', name: '编辑权限', description: '可以修改项目数据' },
  { key: 'delete', name: '删除权限', description: '可以删除记录' },
  { key: 'export', name: '导出权限', description: '可以导出Excel报表' },
  { key: 'manage_users', name: '用户管理', description: '可以管理系统用户' },
  { key: 'system_config', name: '系统配置', description: '可以修改系统设置' }
]

const currentPermissions = computed(() => {
  const role = roles.find(r => r.id === currentRole.value)
  return role?.permissions || []
})

const hasPermission = (key: string): boolean => {
  return currentPermissions.value.includes(key)
}

const switchRole = (roleId: string) => {
  currentRole.value = roleId
  const role = roles.find(r => r.id === roleId)
  actionLog.value.unshift({
    message: `切换到角色: ${role?.name}`,
    success: true,
    timestamp: Date.now()
  })
}

const testAction = (action: string) => {
  const actionNames: Record<string, string> = {
    view: '查看数据',
    edit: '编辑数据',
    delete: '删除数据',
    export: '导出报表'
  }

  if (hasPermission(action)) {
    actionLog.value.unshift({
      message: `✓ ${actionNames[action]} - 操作成功`,
      success: true,
      timestamp: Date.now()
    })
  } else {
    actionLog.value.unshift({
      message: `✗ ${actionNames[action]} - 权限不足`,
      success: false,
      timestamp: Date.now()
    })
  }

  // 限制日志条数
  if (actionLog.value.length > 10) {
    actionLog.value = actionLog.value.slice(0, 10)
  }
}
</script>
