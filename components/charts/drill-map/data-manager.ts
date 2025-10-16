/**
 * 地图数据管理器
 * 负责地图数据的获取、缓存和管理
 */

import * as echarts from 'echarts'
import type {
  GeoJSONData,
  MapDataManager,
  MapLevel,
  CacheItem,
  DataVResponse,
  GeoJSONFeature
} from './types'
import {
  API_PATHS,
  TIMEOUTS,
  CACHE_CONFIG,
  ERROR_MESSAGES,
  ADMIN_CODES,
  NEXT_LEVEL
} from './constants'

export class DrillMapDataManager implements MapDataManager {
  private cache = new Map<string, CacheItem>()
  private pendingRequests = new Map<string, Promise<GeoJSONData>>()

  /**
   * 加载地图数据
   */
  async loadMapData(adcode: string): Promise<GeoJSONData> {
    try {
      // 检查缓存
      const cachedData = this.getFromCache(adcode)
      if (cachedData) {
        console.log(`📦 从缓存加载地图数据: ${adcode}`)
        return cachedData
      }

      // 检查是否有正在进行的请求
      if (this.pendingRequests.has(adcode)) {
        console.log(`⏳ 等待正在进行的请求: ${adcode}`)
        return await this.pendingRequests.get(adcode)!
      }

      // 创建新的请求
      const request = this.fetchMapData(adcode)
      this.pendingRequests.set(adcode, request)

      try {
        const data = await request
        this.saveToCache(adcode, data)
        return data
      } finally {
        this.pendingRequests.delete(adcode)
      }
    } catch (error) {
      console.error(`❌ 加载地图数据失败 ${adcode}:`, error)
      throw new Error(ERROR_MESSAGES.NETWORK_ERROR)
    }
  }

  /**
   * 从API获取地图数据
   */
  private async fetchMapData(adcode: string): Promise<GeoJSONData> {
    const url = API_PATHS.AREA_BOUND(adcode)
    console.log(`🌐 正在获取地图数据: ${url}`)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUTS.API_TIMEOUT)

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        }
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error(`HTTP错误: ${response.status}`)
      }

      const data: DataVResponse = await response.json()

      // 验证数据格式
      if (!this.validateGeoJSONData(data)) {
        throw new Error(ERROR_MESSAGES.DATA_ERROR)
      }

      return data
    } catch (error) {
      clearTimeout(timeoutId)
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(ERROR_MESSAGES.TIMEOUT_ERROR)
      }
      throw error
    }
  }

  /**
   * 验证并修复GeoJSON数据格式
   */
  private validateGeoJSONData(data: any): data is GeoJSONData {
    try {
      if (!data || data.type !== 'FeatureCollection') {
        console.warn('❌ 数据格式错误: 不是FeatureCollection类型')
        return false
      }

      if (!Array.isArray(data.features)) {
        console.warn('❌ 数据格式错误: features不是数组')
        return false
      }

      if (data.features.length === 0) {
        console.warn('❌ 数据格式错误: features数组为空')
        return false
      }

      // 验证和修复每个feature的基本结构
      let validFeatureCount = 0
      let fixedFeatureCount = 0

      data.features.forEach((feature: any, index: number) => {
        let isValid = true

        if (feature.type !== 'Feature') {
          console.warn(`❌ Feature[${index}] 类型错误: ${feature.type}`)
          isValid = false
        }

        if (!feature.properties) {
          console.warn(`❌ Feature[${index}] 缺少properties`)
          isValid = false
        }

        if (!feature.geometry) {
          console.warn(`❌ Feature[${index}] 缺少geometry`)
          isValid = false
        }

        if (isValid && feature.properties) {
          // 检查并修复name属性
          if (!feature.properties.name) {
            // 尝试从备用字段获取名称
            const backupName = feature.properties.name_cn ||
                              feature.properties.NAME ||
                              feature.properties.fullName ||
                              feature.properties.cityname ||
                              `区域_${feature.properties.adcode || index}`

            feature.properties.name = backupName
            fixedFeatureCount++
          }

          // 检查adcode属性
          if (!feature.properties.adcode) {
            feature.properties.adcode = `${index}`
          }

          validFeatureCount++
        }
      })

      // 只要有有效的features就认为数据可用
      if (validFeatureCount === 0) {
        console.warn('❌ 数据格式错误: 没有有效的features')
        return false
      }

      console.log(`✅ 数据验证通过: ${validFeatureCount} 个有效区域${fixedFeatureCount > 0 ? `，修复了 ${fixedFeatureCount} 个区域的名称` : ''}`)

      return true
    } catch (error) {
      console.error('❌ 数据验证异常:', error)
      return false
    }
  }

  /**
   * 注册地图到ECharts
   */
  registerMap(name: string, data: GeoJSONData): void {
    try {
      // 检查地图是否已注册
      if (echarts.getMap(name)) {
        console.log(`📍 地图已存在，重新注册: ${name}`)
      }

      echarts.registerMap(name, data as any)

      // 验证注册是否成功
      const registeredMap = echarts.getMap(name)
      if (!registeredMap) {
        throw new Error('地图注册验证失败')
      }

      console.log(`✅ 地图注册成功: ${name}`)
    } catch (error) {
      console.error(`❌ 地图注册失败 ${name}:`, error)
      throw new Error(`地图注册失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  /**
   * 验证地图注册状态
   */
  async verifyMapRegistration(name: string): Promise<boolean> {
    return new Promise((resolve) => {
      // 使用setTimeout异步检查，确保注册操作完成
      setTimeout(() => {
        try {
          const map = echarts.getMap(name)
          const isRegistered = !!map
          console.log(`🔍 地图注册验证: ${name} = ${isRegistered}`)
          resolve(isRegistered)
        } catch (error) {
          console.warn(`⚠️ 地图注册验证失败 ${name}:`, error)
          resolve(false)
        }
      }, 50) // 50ms延迟确保注册完成
    })
  }

  /**
   * 获取下一级层级信息
   */
  async getNextLevel(currentAdcode: string, clickedName: string): Promise<{ level: MapLevel; adcode: string; name: string }> {
    try {
      // 根据当前层级确定下级层级
      const currentLevel = this.getLevelByAdcode(currentAdcode)
      const nextLevel = NEXT_LEVEL[currentLevel]

      if (!nextLevel) {
        throw new Error('已达到最深层级')
      }

      // 获取点击区域的行政编码
      const targetAdcode = await this.getAdcodeByName(clickedName, currentAdcode)

      return {
        level: nextLevel,
        adcode: targetAdcode,
        name: clickedName
      }
    } catch (error) {
      console.error(`❌ 获取下级层级失败:`, error)
      throw error
    }
  }

  /**
   * 根据区域名称获取行政编码
   */
  async getAreaInfo(name: string, parentAdcode?: string): Promise<{ adcode: string; level: MapLevel }> {
    try {
      // 如果是省份，直接从常量中查找
      if (!parentAdcode || parentAdcode === ADMIN_CODES.CHINA) {
        const provinceCode = ADMIN_CODES.PROVINCES[name as keyof typeof ADMIN_CODES.PROVINCES]
        if (provinceCode) {
          return { adcode: provinceCode, level: 'province' }
        }
      }

      // 从父级数据中查找子级
      const adcode = await this.getAdcodeByName(name, parentAdcode)
      const level = this.getLevelByAdcode(adcode)
      return { adcode, level }
    } catch (error) {
      console.error(`❌ 获取区域信息失败:`, error)
      throw new Error(`无法找到区域 "${name}" 的信息`)
    }
  }

  /**
   * 根据区域名称和父级编码获取行政编码
   */
  private async getAdcodeByName(name: string, parentAdcode?: string): Promise<string> {
    if (!parentAdcode) {
      throw new Error('缺少父级行政编码')
    }

    // 加载父级地图数据
    const parentData = await this.loadMapData(parentAdcode)

    // 在父级数据中查找目标区域
    const targetFeature = parentData.features.find(
      (feature: GeoJSONFeature) => feature.properties.name === name
    )

    if (!targetFeature) {
      throw new Error(`在 ${parentAdcode} 中未找到 "${name}"`)
    }

    // 确保返回字符串格式的adcode
    const adcode = targetFeature.properties.adcode
    return typeof adcode === 'string' ? adcode : String(adcode)
  }

  /**
   * 根据行政编码判断层级
   */
  private getLevelByAdcode(adcode: string): MapLevel {
    if (adcode === ADMIN_CODES.CHINA) return 'country'
    if (adcode.endsWith('0000')) return 'province'
    if (adcode.endsWith('00')) return 'city'
    return 'county'
  }

  /**
   * 从缓存获取数据
   */
  private getFromCache(adcode: string): GeoJSONData | null {
    const item = this.cache.get(adcode)
    if (!item) return null

    // 检查是否过期
    if (Date.now() - item.timestamp > TIMEOUTS.CACHE_EXPIRY) {
      this.cache.delete(adcode)
      return null
    }

    // 更新访问次数
    item.hits++
    return item.data
  }

  /**
   * 保存数据到缓存
   */
  private saveToCache(adcode: string, data: GeoJSONData): void {
    // 如果缓存已满，清理最少使用的项
    if (this.cache.size >= CACHE_CONFIG.MAX_SIZE) {
      this.cleanLeastUsedCache()
    }

    this.cache.set(adcode, {
      data,
      timestamp: Date.now(),
      hits: 1
    })

    console.log(`💾 数据已缓存: ${adcode} (缓存大小: ${this.cache.size})`)
  }

  /**
   * 清理最少使用的缓存项
   */
  private cleanLeastUsedCache(): void {
    let leastUsed: string | null = null
    let minHits = Infinity

    for (const [adcode, item] of this.cache.entries()) {
      if (item.hits < minHits) {
        minHits = item.hits
        leastUsed = adcode
      }
    }

    if (leastUsed) {
      this.cache.delete(leastUsed)
      console.log(`🧹 清理缓存项: ${leastUsed}`)
    }
  }

  /**
   * 清空所有缓存
   */
  clearCache(): void {
    this.cache.clear()
    this.pendingRequests.clear()
    console.log('🧹 已清空所有缓存')
  }

  /**
   * 获取缓存统计信息
   */
  getCacheStats() {
    const entries = Array.from(this.cache.entries())
    return {
      size: this.cache.size,
      totalHits: entries.reduce((sum, [, item]) => sum + item.hits, 0),
      oldestTimestamp: entries.length > 0 ? Math.min(...entries.map(([, item]) => item.timestamp)) : 0,
      newestTimestamp: entries.length > 0 ? Math.max(...entries.map(([, item]) => item.timestamp)) : 0
    }
  }
}

// 创建单例实例
export const mapDataManager = new DrillMapDataManager()
