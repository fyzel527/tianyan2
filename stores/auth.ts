import { defineStore } from 'pinia'
import { UserRole, DataScope, type User } from '~/types/auth'

/**
 * 权限枚举
 */
export enum Permission {
  // 告警权限
  VIEW_ALL_ALARMS = 'view_all_alarms',
  VIEW_REGION_ALARMS = 'view_region_alarms',
  VIEW_PROJECT_ALARMS = 'view_project_alarms',
  MANAGE_REGION_ALARMS = 'manage_region_alarms',
  MANAGE_PROJECT_ALARMS = 'manage_project_alarms',
  HANDLE_PROJECT_ALARMS = 'handle_project_alarms',

  // 摄像头权限
  VIEW_ALL_CAMERAS = 'view_all_cameras',
  VIEW_REGION_CAMERAS = 'view_region_cameras',
  VIEW_PROJECT_CAMERAS = 'view_project_cameras',
  MANAGE_REGION_CAMERAS = 'manage_region_cameras',
  MANAGE_PROJECT_CAMERAS = 'manage_project_cameras',

  // 用户管理权限
  MANAGE_USERS = 'manage_users',
  MANAGE_REGION_USERS = 'manage_region_users',
  MANAGE_PROJECT_USERS = 'manage_project_users',

  // 系统权限
  VIEW_ANALYTICS = 'view_analytics',
  MANAGE_AI_MODELS = 'manage_ai_models',
  SYSTEM_ADMIN = 'system_admin'
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: null,
    isAuthenticated: false
  }),

  actions: {
    async login(credentials: { email: string; password: string }) {
      try {
        // 调用真实认证 API
        const response = await $fetch('http://114.246.204.135:8765/api/auth/login', {
          method: 'POST',
          body: {
            username: credentials.email,
            password: credentials.password
          }
        })

        // 检查响应
        if (!response.success) {
          throw new Error(response.error || '登录失败')
        }

        // 映射后端用户数据到前端格式
        const userInfo = response.user_info
        const mappedUser: User = {
          id: userInfo.user_id,
          name: userInfo.real_name || userInfo.username,
          email: credentials.email,
          role: userInfo.role as UserRole,
          organization: {
            org_id: userInfo.org_id,
            org_name: userInfo.org_name,
            province_code: undefined // 需要后端补充
          },
          data_scope: userInfo.data_scope as DataScope,
          permissions: userInfo.permissions || []
        }

        this.user = mappedUser
        this.token = response.token
        this.isAuthenticated = true

        // 保存到localStorage
        if (process.client) {
          localStorage.setItem('auth_token', this.token)
          localStorage.setItem('user', JSON.stringify(this.user))
        }

        return response
      } catch (error: any) {
        console.error('登录失败:', error)
        throw new Error(error.message || '登录失败，请检查用户名和密码')
      }
    },

    async logout() {
      this.user = null
      this.token = null
      this.isAuthenticated = false

      if (process.client) {
        localStorage.removeItem('auth_token')
        localStorage.removeItem('user')
      }
    },

    async checkAuth() {
      if (process.client) {
        const token = localStorage.getItem('auth_token')
        const userStr = localStorage.getItem('user')

        if (token && userStr) {
          this.token = token
          this.user = JSON.parse(userStr)
          this.isAuthenticated = true
        }
      }
    }
  },

  getters: {
    /**
     * 是否为集团管理员
     */
    isGroupAdmin: (state) => state.user?.role === UserRole.GROUP_ADMIN,

    /**
     * 是否为省级管理员
     */
    isRegionAdmin: (state) => state.user?.role === UserRole.REGION_ADMIN,

    /**
     * 是否为项目管理员
     */
    isProjectAdmin: (state) => state.user?.role === UserRole.PROJECT_ADMIN,

    /**
     * 是否为任意管理员角色
     */
    isAdmin: (state) => {
      return state.user?.role === UserRole.GROUP_ADMIN ||
             state.user?.role === UserRole.REGION_ADMIN ||
             state.user?.role === UserRole.PROJECT_ADMIN
    },

    /**
     * 用户名称
     */
    userName: (state) => state.user?.name || '未登录',

    /**
     * 组织名称
     */
    organizationName: (state) => state.user?.organization.org_name || '',

    /**
     * 用户省份代码
     */
    provinceCode: (state) => state.user?.organization.province_code,

    /**
     * 检查是否有指定权限
     */
    hasPermission: (state) => (permission: Permission) => {
      return state.user?.permissions.includes(permission) || false
    },

    /**
     * 检查是否有任意一个权限
     */
    hasAnyPermission: (state) => (...permissions: Permission[]) => {
      if (!state.user) return false
      return permissions.some(p => state.user!.permissions.includes(p))
    },

    /**
     * 检查是否拥有所有权限
     */
    hasAllPermissions: (state) => (...permissions: Permission[]) => {
      if (!state.user) return false
      return permissions.every(p => state.user!.permissions.includes(p))
    },

    /**
     * 能否访问指定省份的数据
     */
    canAccessProvince: (state) => (provinceCode: string) => {
      if (!state.user) return false

      // 集团级用户可以访问所有省份
      if (state.user.data_scope === DataScope.GLOBAL ||
          state.user.data_scope === DataScope.GLOBAL_READONLY) {
        return true
      }

      // 省级用户只能访问自己的省份
      if (state.user.data_scope === DataScope.REGION ||
          state.user.data_scope === DataScope.REGION_READONLY) {
        return state.user.organization.province_code === provinceCode
      }

      return false
    },

    /**
     * 能否访问指定项目的数据
     */
    canAccessProject: (state) => (provinceCode: string, projectId: string) => {
      if (!state.user) return false

      // 集团级用户可以访问所有项目
      if (state.user.data_scope === DataScope.GLOBAL ||
          state.user.data_scope === DataScope.GLOBAL_READONLY) {
        return true
      }

      // 省级用户可以访问本省的所有项目
      if (state.user.data_scope === DataScope.REGION ||
          state.user.data_scope === DataScope.REGION_READONLY) {
        return state.user.organization.province_code === provinceCode
      }

      // 项目级用户只能访问自己的项目
      if (state.user.data_scope === DataScope.PROJECT ||
          state.user.data_scope === DataScope.PROJECT_READONLY) {
        return state.user.organization.org_id === projectId
      }

      return false
    },

    /**
     * 是否有修改权限(非只读)
     */
    canModify: (state) => {
      if (!state.user) return false

      return state.user.data_scope === DataScope.GLOBAL ||
             state.user.data_scope === DataScope.REGION ||
             state.user.data_scope === DataScope.PROJECT
    }
  }
})
