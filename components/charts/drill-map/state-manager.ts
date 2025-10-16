/**
 * 地图状态管理器
 * 负责地图状态的管理、导航历史和状态变更
 */

import type {
  MapState,
  MapStateManager,
  BreadcrumbItem,
  MapLevel
} from './types'
import { ADMIN_CODES, LEVEL_NAMES } from './constants'

export class DrillMapStateManager implements MapStateManager {
  private _state: MapState
  private listeners: Set<(state: MapState) => void> = new Set()

  constructor(initialState?: Partial<MapState>) {
    // 初始化默认状态
    this._state = {
      level: 'country',
      currentArea: '中国',
      adcode: ADMIN_CODES.CHINA,
      breadcrumb: [{
        name: '中国',
        adcode: ADMIN_CODES.CHINA,
        level: 'country'
      }],
      ...initialState
    }

    console.log('🏗️ 地图状态管理器已初始化:', this._state)
  }

  /**
   * 获取当前状态
   */
  get state(): MapState {
    return { ...this._state }
  }

  /**
   * 设置状态
   */
  setState(newState: Partial<MapState>): void {
    const prevState = { ...this._state }
    this._state = { ...this._state, ...newState }

    console.log('📝 状态已更新:', {
      from: prevState,
      to: this._state,
      changed: Object.keys(newState)
    })

    // 通知所有监听器
    this.notifyListeners()
  }

  /**
   * 下钻到指定区域
   */
  drillDown(area: string, adcode: string, level: MapLevel): void {
    // 创建新的面包屑项
    const newBreadcrumbItem: BreadcrumbItem = {
      name: area,
      adcode: adcode,
      level: level
    }

    // 检查是否已存在相同的层级，如果存在则替换
    const existingIndex = this._state.breadcrumb.findIndex(item => item.level === level)
    let newBreadcrumb: BreadcrumbItem[]

    if (existingIndex !== -1) {
      // 替换现有层级及其后续层级
      newBreadcrumb = [
        ...this._state.breadcrumb.slice(0, existingIndex),
        newBreadcrumbItem
      ]
    } else {
      // 添加新层级
      newBreadcrumb = [...this._state.breadcrumb, newBreadcrumbItem]
    }

    this.setState({
      level: level,
      currentArea: area,
      adcode: adcode,
      breadcrumb: newBreadcrumb
    })

    console.log(`🎯 下钻到 ${LEVEL_NAMES[level]}: ${area} (${adcode})`)
  }

  /**
   * 返回上一级
   */
  goBack(): void {
    if (!this.canGoBack()) {
      console.warn('⚠️ 已在顶级，无法返回')
      return
    }

    const newBreadcrumb = this._state.breadcrumb.slice(0, -1)
    const prevLevel = newBreadcrumb[newBreadcrumb.length - 1]

    this.setState({
      level: prevLevel.level,
      currentArea: prevLevel.name,
      adcode: prevLevel.adcode,
      breadcrumb: newBreadcrumb
    })

    console.log(`⬆️ 返回到 ${LEVEL_NAMES[prevLevel.level]}: ${prevLevel.name}`)
  }

  /**
   * 返回首页（全国）
   */
  goHome(): void {
    const homeState = {
      level: 'country' as MapLevel,
      currentArea: '中国',
      adcode: ADMIN_CODES.CHINA,
      breadcrumb: [{
        name: '中国',
        adcode: ADMIN_CODES.CHINA,
        level: 'country' as MapLevel
      }]
    }

    this.setState(homeState)
    console.log('🏠 返回全国视图')
  }

  /**
   * 导航到面包屑中的指定层级
   */
  navigateToBreadcrumb(index: number): void {
    if (index < 0 || index >= this._state.breadcrumb.length) {
      console.warn('⚠️ 无效的面包屑索引:', index)
      return
    }

    const targetItem = this._state.breadcrumb[index]
    const newBreadcrumb = this._state.breadcrumb.slice(0, index + 1)

    this.setState({
      level: targetItem.level,
      currentArea: targetItem.name,
      adcode: targetItem.adcode,
      breadcrumb: newBreadcrumb
    })

    console.log(`🧭 导航到面包屑: ${targetItem.name} (${LEVEL_NAMES[targetItem.level]})`)
  }

  /**
   * 检查是否可以返回上一级
   */
  canGoBack(): boolean {
    return this._state.breadcrumb.length > 1
  }

  /**
   * 检查是否可以返回首页
   */
  canGoHome(): boolean {
    return this._state.level !== 'country'
  }

  /**
   * 检查是否可以继续下钻
   */
  canDrillDown(targetLevel?: MapLevel): boolean {
    const currentLevel = this._state.level

    if (!targetLevel) {
      // 检查是否还有下级层级
      const levelOrder: MapLevel[] = ['country', 'province', 'city', 'county']
      const currentIndex = levelOrder.indexOf(currentLevel)
      return currentIndex < levelOrder.length - 1
    }

    // 检查目标层级是否合法
    const levelOrder: MapLevel[] = ['country', 'province', 'city', 'county']
    const currentIndex = levelOrder.indexOf(currentLevel)
    const targetIndex = levelOrder.indexOf(targetLevel)

    return targetIndex === currentIndex + 1
  }

  /**
   * 获取当前层级的显示名称
   */
  getCurrentLevelName(): string {
    return LEVEL_NAMES[this._state.level]
  }

  /**
   * 获取面包屑路径字符串
   */
  getBreadcrumbPath(): string {
    return this._state.breadcrumb.map(item => item.name).join(' > ')
  }

  /**
   * 重置状态到初始状态
   */
  reset(): void {
    this.goHome()
    console.log('🔄 状态已重置')
  }

  /**
   * 添加状态变更监听器
   */
  addListener(listener: (state: MapState) => void): () => void {
    this.listeners.add(listener)

    // 返回取消监听的函数
    return () => {
      this.listeners.delete(listener)
    }
  }

  /**
   * 移除所有监听器
   */
  removeAllListeners(): void {
    this.listeners.clear()
  }

  /**
   * 通知所有监听器
   */
  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.state)
      } catch (error) {
        console.error('❌ 状态监听器执行错误:', error)
      }
    })
  }

  /**
   * 导出状态为JSON
   */
  exportState(): string {
    return JSON.stringify(this._state, null, 2)
  }

  /**
   * 从JSON导入状态
   */
  importState(stateJson: string): void {
    try {
      const importedState = JSON.parse(stateJson) as MapState

      // 验证状态格式
      if (this.validateState(importedState)) {
        this.setState(importedState)
        console.log('📥 状态导入成功')
      } else {
        throw new Error('状态格式无效')
      }
    } catch (error) {
      console.error('❌ 状态导入失败:', error)
      throw new Error('状态导入失败: ' + (error instanceof Error ? error.message : '未知错误'))
    }
  }

  /**
   * 验证状态格式
   */
  private validateState(state: any): state is MapState {
    return (
      state &&
      typeof state.level === 'string' &&
      typeof state.currentArea === 'string' &&
      typeof state.adcode === 'string' &&
      Array.isArray(state.breadcrumb) &&
      state.breadcrumb.every((item: any) =>
        item &&
        typeof item.name === 'string' &&
        typeof item.adcode === 'string' &&
        typeof item.level === 'string'
      )
    )
  }

  /**
   * 获取状态统计信息
   */
  getStateStats() {
    return {
      currentLevel: this._state.level,
      currentLevelName: this.getCurrentLevelName(),
      breadcrumbLength: this._state.breadcrumb.length,
      breadcrumbPath: this.getBreadcrumbPath(),
      canGoBack: this.canGoBack(),
      canGoHome: this.canGoHome(),
      canDrillDown: this.canDrillDown(),
      listenersCount: this.listeners.size
    }
  }
}

// 创建单例实例
export const mapStateManager = new DrillMapStateManager()
