/**
 * 三级地图下钻类型定义
 */

// 地图层级类型
export type MapLevel = 'country' | 'province' | 'city' | 'county'

// 面包屑导航项
export interface BreadcrumbItem {
  name: string
  adcode: string
  level: MapLevel
}

// 地图状态
export interface MapState {
  level: MapLevel
  currentArea: string
  adcode: string
  breadcrumb: BreadcrumbItem[]
}

// GeoJSON数据类型
export interface GeoJSONFeature {
  type: 'Feature'
  properties: {
    name: string
    adcode: string | number
    level: string
    parent: { adcode: number } | string
    childrenNum: number
    center?: [number, number]
    centroid?: [number, number]
    subFeatureIndex?: number
    acroutes?: number[]
  }
  geometry: {
    type: string
    coordinates: any[]
  }
}

export interface GeoJSONData {
  type: 'FeatureCollection'
  features: GeoJSONFeature[]
}

// ECharts点击事件参数
export interface EChartsClickParams {
  componentType: string
  seriesType: string
  seriesIndex: number
  seriesName: string
  name: string
  dataIndex: number
  data: any
  value: any
}

// 地图配置
export interface DrillMapConfig {
  allowedProvinces?: string[]
  allowedCities?: string[]
  allowedCounties?: string[]
  drillDepth: MapLevel
  showDataV?: boolean
  autoCenter?: boolean
  enableZoom?: boolean
}

// 地图数据项
export interface MapDataItem {
  name: string
  value: number
  adcode?: string
}

// 地图选项配置
export interface MapOption {
  tooltip: any
  visualMap?: any
  series: Array<{
    type: 'map'
    map: string
    data: MapDataItem[]
    nameMap?: Record<string, string>
    emphasis?: any
    select?: any
    itemStyle?: any
    label?: any
  }>
}

// 组件Props类型
export interface DrillMapProps {
  className?: string
  height?: string
  config?: DrillMapConfig
  data?: MapDataItem[]
}

// 数据管理器接口
export interface MapDataManager {
  loadMapData(adcode: string): Promise<GeoJSONData>
  registerMap(name: string, data: GeoJSONData): void
  getNextLevel(currentAdcode: string, clickedName: string): Promise<{ level: MapLevel; adcode: string; name: string }>
  getAreaInfo(name: string, parentAdcode?: string): Promise<{ adcode: string; level: MapLevel }>
  clearCache(): void
}

// 状态管理器接口
export interface MapStateManager {
  state: MapState
  setState(newState: Partial<MapState>): void
  drillDown(area: string, adcode: string, level: MapLevel): void
  goBack(): void
  goHome(): void
  canGoBack(): boolean
  canGoHome(): boolean
  addListener(listener: (state: MapState) => void): () => void
}

// API响应类型
export interface DataVResponse {
  type: 'FeatureCollection'
  features: GeoJSONFeature[]
}

// 缓存项类型
export interface CacheItem {
  data: GeoJSONData
  timestamp: number
  hits: number
}

// 错误类型
export interface MapError {
  type: 'network' | 'data' | 'permission'
  message: string
  code?: string
}
