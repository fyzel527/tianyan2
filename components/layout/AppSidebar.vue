<template>
  <aside class="w-60 bg-slate-900 h-[calc(100vh-4rem)]">
    <nav class="p-4 space-y-2">
      <a
        v-for="(item, index) in visibleMenuItems"
        :key="index"
        :href="item.href"
        :class="[
          'flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors',
          item.active
            ? 'bg-blue-600 text-white'
            : 'text-gray-100 hover:bg-slate-600 hover:text-white'
        ]"
        @click.prevent="handleItemClick(item)"
      >
        <component :is="item.icon" class="w-5 h-5" />
        <span class="text-sm font-medium">{{ item.label }}</span>
      </a>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { ref, h, computed, onMounted } from 'vue'
import { usePermission } from '~/composables/usePermission'
import { UserRole } from '~/types/auth'

const { currentUser, hasRole, isAdmin } = usePermission()

// 图标组件
const BarChart3Icon = () => h('svg', {
  class: 'w-5 h-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('path', { d: 'M3 3v18h18' }),
  h('path', { d: 'M18 17V9' }),
  h('path', { d: 'M13 17V5' }),
  h('path', { d: 'M8 17v-3' })
])

const WrenchIcon = () => h('svg', {
  class: 'w-5 h-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('path', { d: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z' })
])

const TrendingUpIcon = () => h('svg', {
  class: 'w-5 h-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('polyline', { points: '22 7 13.5 15.5 8.5 10.5 2 17' }),
  h('polyline', { points: '16 7 22 7 22 13' })
])

const Building2Icon = () => h('svg', {
  class: 'w-5 h-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('path', { d: 'M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z' }),
  h('path', { d: 'M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2' }),
  h('path', { d: 'M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2' }),
  h('path', { d: 'M10 6h4' }),
  h('path', { d: 'M10 10h4' }),
  h('path', { d: 'M10 14h4' }),
  h('path', { d: 'M10 18h4' })
])

const TruckIcon = () => h('svg', {
  class: 'w-5 h-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('path', { d: 'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2' }),
  h('path', { d: 'M15 18H9' }),
  h('path', { d: 'M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14' }),
  h('circle', { cx: '17', cy: '18', r: '2' }),
  h('circle', { cx: '7', cy: '18', r: '2' })
])

const FileTextIcon = () => h('svg', {
  class: 'w-5 h-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('path', { d: 'M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z' }),
  h('polyline', { points: '14 2 14 8 20 8' }),
  h('line', { x1: '16', y1: '13', x2: '8', y2: '13' }),
  h('line', { x1: '16', y1: '17', x2: '8', y2: '17' }),
  h('line', { x1: '10', y1: '9', x2: '8', y2: '9' })
])

const DatabaseIcon = () => h('svg', {
  class: 'w-5 h-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('ellipse', { cx: '12', cy: '5', rx: '9', ry: '3' }),
  h('path', { d: 'M3 5V19A9 3 0 0 0 21 19V5' }),
  h('path', { d: 'M3 12A9 3 0 0 0 21 12' })
])

// 告警图标
const AlertIcon = () => h('svg', {
  class: 'w-5 h-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('path', { d: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z' }),
  h('line', { x1: '12', y1: '9', x2: '12', y2: '13' }),
  h('line', { x1: '12', y1: '17', x2: '12.01', y2: '17' })
])

// 用户图标
const UsersIcon = () => h('svg', {
  class: 'w-5 h-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }),
  h('circle', { cx: '9', cy: '7', r: '4' }),
  h('path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }),
  h('path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' })
])

// 摄像头图标
const VideoIcon = () => h('svg', {
  class: 'w-5 h-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('polygon', { points: '23 7 16 12 23 17 23 7' }),
  h('rect', { x: '1', y: '5', width: '15', height: '14', rx: '2', ry: '2' })
])

// 添加监控图标
const MonitorIcon = () => h('svg', {
  class: 'w-5 h-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('rect', { x: '2', y: '3', width: '20', height: '14', rx: '2' }),
  h('path', { d: 'M8 21h8' }),
  h('path', { d: 'M12 17v4' })
])

// 设置图标
const SettingsIcon = () => h('svg', {
  class: 'w-5 h-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('path', { d: 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z' }),
  h('circle', { cx: '12', cy: '12', r: '3' })
])

interface MenuItem {
  icon: any
  label: string
  href: string
  active: boolean
  isRoute: boolean
  requiredRoles?: UserRole[]
  requiredPermissions?: string[]
}

const allMenuItems = ref<MenuItem[]>([
  {
    icon: AlertIcon,
    label: '告警管理',
    href: '/alarms',
    active: false,
    isRoute: true
  },
  {
    icon: VideoIcon,
    label: '摄像头管理',
    href: '/cameras',
    active: false,
    isRoute: true
  },
  {
    icon: UsersIcon,
    label: '用户管理',
    href: '/users',
    active: false,
    isRoute: true,
    requiredRoles: [UserRole.GROUP_ADMIN, UserRole.REGION_ADMIN, UserRole.PROJECT_ADMIN]
  },
  {
    icon: Building2Icon,
    label: '组织管理',
    href: '/organizations',
    active: false,
    isRoute: true,
    requiredRoles: [UserRole.GROUP_ADMIN, UserRole.REGION_ADMIN]
  },
  {
    icon: BarChart3Icon,
    label: '数据分析',
    href: '/analytics',
    active: false,
    isRoute: true
  },
  {
    icon: MonitorIcon,
    label: '数据大屏',
    href: '/dashboard',
    active: false,
    isRoute: true
  },
  {
    icon: FileTextIcon,
    label: '报表导出',
    href: '/reports',
    active: false,
    isRoute: true
  },
  {
    icon: SettingsIcon,
    label: '系统设置',
    href: '/settings',
    active: false,
    isRoute: true,
    requiredRoles: [UserRole.GROUP_ADMIN, UserRole.REGION_ADMIN, UserRole.PROJECT_ADMIN]
  }
])

// 根据权限过滤菜单项
const visibleMenuItems = computed(() => {
  const user = currentUser.value
  if (!user) return []

  return allMenuItems.value.filter(item => {
    // 如果没有角色要求,所有人都可见
    if (!item.requiredRoles || item.requiredRoles.length === 0) {
      return true
    }

    // 检查角色
    return hasRole(item.requiredRoles)
  })
})

const handleItemClick = (item: MenuItem) => {
  allMenuItems.value.forEach(i => {
    i.active = i.href === item.href
  })

  // 如果是路由链接,跳转到新页面
  if (item.isRoute) {
    window.location.href = item.href
    return
  }

  // 否则滚动到对应区域
  const targetId = item.href.substring(1)
  const targetElement = document.getElementById(targetId)
  if (targetElement) {
    targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// 设置当前活动菜单项
onMounted(() => {
  const currentPath = window.location.pathname
  allMenuItems.value.forEach(item => {
    if (item.href === currentPath) {
      item.active = true
    }
  })
})
</script>
