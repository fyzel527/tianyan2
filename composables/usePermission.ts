/**
 * 权限控制 Composable
 * 用于检查用户权限、角色和数据范围
 */

import { computed } from 'vue'
import type { User } from '~/types/auth'

// 从类型文件导入枚举,仅在函数内部使用,不重新导出
import { UserRole, DataScope } from '~/types/auth'

export const usePermission = () => {
  /**
   * 获取当前登录用户
   */
  const getCurrentUser = (): User | null => {
    if (process.client) {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        try {
          return JSON.parse(userStr) as User
        } catch (e) {
          console.error('解析用户信息失败:', e)
          return null
        }
      }
    }
    return null
  }

  const currentUser = computed(() => getCurrentUser())

  /**
   * 检查用户是否有指定角色
   */
  const hasRole = (role: UserRole | UserRole[]): boolean => {
    const user = getCurrentUser()
    if (!user) return false

    if (Array.isArray(role)) {
      return role.includes(user.role as UserRole)
    }
    return user.role === role
  }

  /**
   * 检查是否是管理员角色
   */
  const isAdmin = computed(() => {
    return hasRole([
      UserRole.GROUP_ADMIN,
      UserRole.REGION_ADMIN,
      UserRole.PROJECT_ADMIN
    ])
  })

  /**
   * 检查是否是集团级角色
   */
  const isGroupLevel = computed(() => {
    return hasRole([UserRole.GROUP_ADMIN, UserRole.GROUP_USER])
  })

  /**
   * 检查是否有指定权限
   */
  const hasPermission = (permission: string | string[]): boolean => {
    const user = getCurrentUser()
    if (!user || !user.permissions) return false

    if (Array.isArray(permission)) {
      // 需要拥有所有权限
      return permission.every(p => user.permissions.includes(p))
    }
    return user.permissions.includes(permission)
  }

  /**
   * 检查是否有任一权限
   */
  const hasAnyPermission = (permissions: string[]): boolean => {
    const user = getCurrentUser()
    if (!user || !user.permissions) return false
    return permissions.some(p => user.permissions.includes(p))
  }

  /**
   * 检查数据范围
   */
  const hasDataScope = (scope: DataScope | DataScope[]): boolean => {
    const user = getCurrentUser()
    if (!user) return false

    if (Array.isArray(scope)) {
      return scope.includes(user.data_scope as DataScope)
    }
    return user.data_scope === scope
  }

  /**
   * 是否可以访问全局数据
   */
  const canAccessGlobalData = computed(() => {
    return hasDataScope([DataScope.GLOBAL, DataScope.GLOBAL_READONLY])
  })

  /**
   * 是否可以修改数据 (非只读)
   */
  const canModifyData = computed(() => {
    const user = getCurrentUser()
    if (!user) return false
    return !user.data_scope.includes('readonly')
  })

  /**
   * 根据数据范围过滤数据
   * @param items 要过滤的数据数组
   * @param orgIdField 组织ID字段名
   */
  const filterByDataScope = <T extends Record<string, any>>(
    items: T[],
    orgIdField: string = 'organization_id'
  ): T[] => {
    const user = getCurrentUser()
    if (!user) return []

    // 全局权限,返回所有数据
    if (canAccessGlobalData.value) {
      return items
    }

    // 区域权限,过滤区域数据
    if (user.data_scope === DataScope.REGION && user.region_id) {
      return items.filter(item => item.region_id === user.region_id)
    }

    // 项目权限,过滤项目数据
    if (
      (user.data_scope === DataScope.PROJECT ||
       user.data_scope === DataScope.PROJECT_READONLY) &&
      user.project_id
    ) {
      return items.filter(item => item.project_id === user.project_id)
    }

    // 默认返回属于用户组织的数据
    if (user.organization_id) {
      return items.filter(item => item[orgIdField] === user.organization_id)
    }

    return []
  }

  /**
   * 获取菜单项 (根据权限过滤)
   */
  const getAvailableMenus = () => {
    const user = getCurrentUser()
    if (!user) return []

    interface MenuItem {
      name: string
      path: string
      icon: string
      requiredRoles?: UserRole[]
      requiredPermissions?: string[]
    }

    // 定义所有菜单项
    const allMenus: MenuItem[] = [
      {
        name: '首页',
        path: '/',
        icon: 'home'
      },
      {
        name: '告警管理',
        path: '/alarms',
        icon: 'alert-triangle'
      },
      {
        name: '摄像头管理',
        path: '/cameras',
        icon: 'video'
      },
      {
        name: '用户管理',
        path: '/users',
        icon: 'users',
        requiredRoles: [
          UserRole.GROUP_ADMIN,
          UserRole.REGION_ADMIN,
          UserRole.PROJECT_ADMIN
        ],
        requiredPermissions: ['users:read']
      },
      {
        name: '组织管理',
        path: '/organizations',
        icon: 'building',
        requiredRoles: [UserRole.GROUP_ADMIN, UserRole.REGION_ADMIN],
        requiredPermissions: ['organizations:read']
      },
      {
        name: '数据分析',
        path: '/analytics',
        icon: 'bar-chart-2'
      },
      {
        name: '数据大屏',
        path: '/dashboard',
        icon: 'monitor'
      },
      {
        name: '报表导出',
        path: '/reports',
        icon: 'file-text',
        requiredPermissions: ['reports:export']
      },
      {
        name: '系统设置',
        path: '/settings',
        icon: 'settings',
        requiredRoles: [
          UserRole.GROUP_ADMIN,
          UserRole.REGION_ADMIN,
          UserRole.PROJECT_ADMIN
        ]
      }
    ]

    // 过滤菜单
    return allMenus.filter(menu => {
      // 检查角色要求
      if (menu.requiredRoles && menu.requiredRoles.length > 0) {
        if (!hasRole(menu.requiredRoles)) {
          return false
        }
      }

      // 检查权限要求
      if (menu.requiredPermissions && menu.requiredPermissions.length > 0) {
        if (!hasAnyPermission(menu.requiredPermissions)) {
          return false
        }
      }

      return true
    })
  }

  return {
    currentUser,
    hasRole,
    isAdmin,
    isGroupLevel,
    hasPermission,
    hasAnyPermission,
    hasDataScope,
    canAccessGlobalData,
    canModifyData,
    filterByDataScope,
    getAvailableMenus
  }
}
