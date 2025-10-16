/**
 * 权限指令插件
 * 用法: v-permission="'users:create'" 或 v-permission="['users:create', 'users:update']"
 */

import { defineNuxtPlugin } from '#app'
import type { DirectiveBinding } from 'vue'
import { usePermission } from '~/composables/usePermission'

export default defineNuxtPlugin((nuxtApp) => {
  // 注册 v-permission 指令
  nuxtApp.vueApp.directive('permission', {
    mounted(el: HTMLElement, binding: DirectiveBinding) {
      const { hasPermission, hasAnyPermission } = usePermission()
      const value = binding.value

      if (!value) {
        return
      }

      let hasAuth = false

      if (Array.isArray(value)) {
        // 如果是数组,检查是否拥有任一权限
        if (binding.modifiers.all) {
          // 使用 v-permission.all 时需要所有权限
          hasAuth = hasPermission(value)
        } else {
          // 默认行为:拥有任一权限即可
          hasAuth = hasAnyPermission(value)
        }
      } else {
        // 单个权限
        hasAuth = hasPermission(value)
      }

      if (!hasAuth) {
        // 没有权限时的处理
        if (binding.modifiers.hide) {
          // v-permission.hide: 隐藏元素
          el.style.display = 'none'
        } else if (binding.modifiers.disabled) {
          // v-permission.disabled: 禁用元素
          el.setAttribute('disabled', 'disabled')
          el.style.cursor = 'not-allowed'
          el.style.opacity = '0.6'
        } else {
          // 默认行为:移除元素
          el.parentNode?.removeChild(el)
        }
      }
    },

    updated(el: HTMLElement, binding: DirectiveBinding) {
      // 当绑定值更新时重新检查权限
      const { hasPermission, hasAnyPermission } = usePermission()
      const value = binding.value

      if (!value) {
        return
      }

      let hasAuth = false

      if (Array.isArray(value)) {
        if (binding.modifiers.all) {
          hasAuth = hasPermission(value)
        } else {
          hasAuth = hasAnyPermission(value)
        }
      } else {
        hasAuth = hasPermission(value)
      }

      if (!hasAuth) {
        if (binding.modifiers.hide) {
          el.style.display = 'none'
        } else if (binding.modifiers.disabled) {
          el.setAttribute('disabled', 'disabled')
          el.style.cursor = 'not-allowed'
          el.style.opacity = '0.6'
        } else {
          el.parentNode?.removeChild(el)
        }
      } else {
        // 有权限时恢复元素状态
        if (binding.modifiers.hide) {
          el.style.display = ''
        } else if (binding.modifiers.disabled) {
          el.removeAttribute('disabled')
          el.style.cursor = ''
          el.style.opacity = ''
        }
      }
    }
  })

  // 注册 v-role 指令 (检查角色)
  nuxtApp.vueApp.directive('role', {
    mounted(el: HTMLElement, binding: DirectiveBinding) {
      const { hasRole } = usePermission()
      const value = binding.value

      if (!value) {
        return
      }

      const hasRequiredRole = hasRole(value)

      if (!hasRequiredRole) {
        if (binding.modifiers.hide) {
          el.style.display = 'none'
        } else if (binding.modifiers.disabled) {
          el.setAttribute('disabled', 'disabled')
          el.style.cursor = 'not-allowed'
          el.style.opacity = '0.6'
        } else {
          el.parentNode?.removeChild(el)
        }
      }
    },

    updated(el: HTMLElement, binding: DirectiveBinding) {
      const { hasRole } = usePermission()
      const value = binding.value

      if (!value) {
        return
      }

      const hasRequiredRole = hasRole(value)

      if (!hasRequiredRole) {
        if (binding.modifiers.hide) {
          el.style.display = 'none'
        } else if (binding.modifiers.disabled) {
          el.setAttribute('disabled', 'disabled')
          el.style.cursor = 'not-allowed'
          el.style.opacity = '0.6'
        } else {
          el.parentNode?.removeChild(el)
        }
      } else {
        if (binding.modifiers.hide) {
          el.style.display = ''
        } else if (binding.modifiers.disabled) {
          el.removeAttribute('disabled')
          el.style.cursor = ''
          el.style.opacity = ''
        }
      }
    }
  })
})
