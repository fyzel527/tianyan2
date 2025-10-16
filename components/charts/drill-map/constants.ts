/**
 * 三级地图下钻常量配置
 */

import type { MapLevel, DrillMapConfig } from './types'

// DataV GeoAtlas API基础URL
export const DATAV_API_BASE = 'https://geo.datav.aliyun.com/areas_v3/bound'

// 行政编码映射
export const ADMIN_CODES = {
  CHINA: '100000',
  // 省份编码
  PROVINCES: {
    '北京市': '110000',
    '天津市': '120000',
    '河北省': '130000',
    '山西省': '140000',
    '内蒙古自治区': '150000',
    '辽宁省': '210000',
    '吉林省': '220000',
    '黑龙江省': '230000',
    '上海市': '310000',
    '江苏省': '320000',
    '浙江省': '330000',
    '安徽省': '340000',
    '福建省': '350000',
    '江西省': '360000',
    '山东省': '370000',
    '河南省': '410000',
    '湖北省': '420000',
    '湖南省': '430000',
    '广东省': '440000',
    '广西壮族自治区': '450000',
    '海南省': '460000',
    '重庆市': '500000',
    '四川省': '510000',
    '贵州省': '520000',
    '云南省': '530000',
    '西藏自治区': '540000',
    '陕西省': '610000',
    '甘肃省': '620000',
    '青海省': '630000',
    '宁夏回族自治区': '640000',
    '新疆维吾尔自治区': '650000',
    '台湾省': '710000',
    '香港特别行政区': '810000',
    '澳门特别行政区': '820000'
  }
} as const

// 层级映射关系
export const LEVEL_HIERARCHY: Record<MapLevel, MapLevel | null> = {
  country: null,
  province: 'country',
  city: 'province',
  county: 'city'
}

// 下级层级映射
export const NEXT_LEVEL: Record<MapLevel, MapLevel | null> = {
  country: 'province',
  province: 'city',
  city: 'county',
  county: null
}

// 层级显示名称
export const LEVEL_NAMES: Record<MapLevel, string> = {
  country: '全国',
  province: '省份',
  city: '城市',
  county: '县区'
}

// 默认地图配置
export const DEFAULT_MAP_CONFIG: DrillMapConfig = {
  drillDepth: 'county',
  showDataV: true,
  autoCenter: true,
  enableZoom: true
}

// 地图样式配置
export const MAP_STYLES = {
  emphasis: {
    itemStyle: {
      color: '#2d8cf0',
      borderColor: '#fff',
      borderWidth: 2
    },
    label: {
      show: true,
      fontSize: 12,
      fontWeight: 'bold',
      color: '#fff'
    }
  },
  select: {
    itemStyle: {
      color: '#2d8cf0'
    },
    label: {
      show: true,
      fontSize: 12,
      fontWeight: 'bold',
      color: '#fff'
    }
  },
  normal: {
    itemStyle: {
      color: '#e6f3ff',
      borderColor: '#8cc8ff',
      borderWidth: 1
    },
    label: {
      show: true,
      fontSize: 10,
      color: '#333'
    }
  }
}

// 超时配置
export const TIMEOUTS = {
  API_TIMEOUT: 5000,
  CACHE_EXPIRY: 30 * 60 * 1000, // 30分钟
  RETRY_DELAY: 1000,
  ANIMATION_DURATION: 300
}

// 缓存配置
export const CACHE_CONFIG = {
  MAX_SIZE: 50,
  STORAGE_KEY: 'drill_map_cache',
  VERSION: '1.0.0'
}

// 错误消息
export const ERROR_MESSAGES = {
  NETWORK_ERROR: '网络连接失败，请检查网络设置',
  DATA_ERROR: '地图数据格式错误',
  PERMISSION_ERROR: '该区域不允许下钻',
  TIMEOUT_ERROR: '请求超时，请重试',
  UNKNOWN_ERROR: '未知错误，请稍后重试'
}

// API路径模板
export const API_PATHS = {
  AREA_BOUND: (adcode: string) => `${DATAV_API_BASE}/${adcode}_full.json`,
  AREA_SIMPLE: (adcode: string) => `${DATAV_API_BASE}/${adcode}.json`
}

// 地图默认样式主题
export const MAP_THEMES = {
  default: {
    backgroundColor: '#f5f5f5',
    areaColor: '#e6f3ff',
    borderColor: '#8cc8ff',
    emphasisColor: '#2d8cf0',
    labelColor: '#333'
  },
  dark: {
    backgroundColor: '#2c3e50',
    areaColor: '#34495e',
    borderColor: '#7f8c8d',
    emphasisColor: '#3498db',
    labelColor: '#ecf0f1'
  }
}
