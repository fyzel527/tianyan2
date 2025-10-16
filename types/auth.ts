/**
 * 认证和权限相关的类型定义
 */

/**
 * 用户角色枚举
 */
export enum UserRole {
  GROUP_ADMIN = 'group_admin',    // 集团管理员
  GROUP_USER = 'group_user',       // 集团用户
  REGION_ADMIN = 'region_admin',   // 区域管理员
  REGION_USER = 'region_user',     // 区域用户
  PROJECT_ADMIN = 'project_admin', // 项目管理员
  PROJECT_USER = 'project_user'    // 项目用户
}

/**
 * 数据范围枚举
 */
export enum DataScope {
  GLOBAL = 'global',                   // 全局数据
  GLOBAL_READONLY = 'global_readonly', // 全局只读
  REGION = 'region',                   // 区域数据
  PROJECT = 'project',                 // 项目数据
  PROJECT_READONLY = 'project_readonly' // 项目只读
}

/**
 * 用户信息接口
 */
export interface User {
  id: string
  username?: string
  name: string
  email?: string
  role: string
  data_scope: string
  permissions: string[]
  organization?: {
    org_id: string
    org_name: string
    province_code?: string
  }
  organization_id?: string
  region_id?: string
  project_id?: string
  created_at?: string
  updated_at?: string
}
