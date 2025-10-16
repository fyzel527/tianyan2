<template>
  <Card class="overflow-hidden">
    <CardContent class="p-4 space-y-4">
      <!-- 地图控制面板 -->
      <div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div class="flex items-center gap-4">
          <span class="text-sm font-medium">当前层级: {{ currentLevelName }}</span>
          <span class="text-sm text-muted-foreground">{{ mapState.currentArea }}</span>
        </div>
        <div class="flex items-center gap-2">
          <button
            v-if="canGoBack"
            @click="handleGoBack"
            class="px-3 py-1 text-sm bg-white dark:bg-gray-700 border rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
          >
            返回上级
          </button>
          <button
            v-if="canGoHome"
            @click="handleGoHome"
            class="px-3 py-1 text-sm bg-white dark:bg-gray-700 border rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
          >
            返回全国
          </button>
        </div>
      </div>

      <!-- 面包屑导航 -->
      <div class="flex items-center gap-2 text-sm">
        <span
          v-for="(crumb, index) in mapState.breadcrumb"
          :key="`${crumb.adcode}-${index}`"
          class="flex items-center gap-2"
        >
          <button
            @click="handleBreadcrumbClick(index)"
            class="text-blue-600 hover:underline"
            :class="{ 'font-semibold': index === mapState.breadcrumb.length - 1 }"
            :disabled="index === mapState.breadcrumb.length - 1"
          >
            {{ crumb.name }}
          </button>
          <span v-if="index < mapState.breadcrumb.length - 1" class="text-gray-400">/</span>
        </span>
      </div>

      <!-- 地图图表 -->
      <div class="relative w-full" :style="{ height }">
        <!-- 加载遮罩 -->
        <div v-if="loading" class="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 z-10">
          <div class="text-center">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
            <p class="text-sm text-muted-foreground">地图加载中...</p>
          </div>
        </div>

        <!-- 错误遮罩 -->
        <div v-if="error" class="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 z-10">
          <div class="text-center">
            <p class="text-red-500 mb-2">{{ error }}</p>
            <button
              @click="handleRetry"
              class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
            >
              重试
            </button>
          </div>
        </div>

        <!-- 地图容器 (始终存在于DOM中) -->
        <div ref="chartRef" class="w-full h-full" />
      </div>

      <!-- 数据源标识 -->
      <div v-if="config.showDataV" class="text-xs text-gray-500 text-center">
        数据来源: DataV.GeoAtlas
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import { mapDataManager } from './data-manager'
import { mapStateManager } from './state-manager'
import type { DrillMapProps, MapDataItem, EChartsClickParams, DrillMapConfig } from './types'
import { DEFAULT_MAP_CONFIG, NEXT_LEVEL, LEVEL_NAMES, MAP_STYLES, TIMEOUTS } from './constants'

const props = withDefaults(defineProps<DrillMapProps>(), {
  height: '600px',
  data: () => [],
  config: () => DEFAULT_MAP_CONFIG
})

const emit = defineEmits<{
  'area-click': [area: string, level: string]
  'state-change': [state: any]
}>()

const chartRef = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null

const loading = ref(false)
const error = ref<string | null>(null)
const mapState = ref(mapStateManager.state)
const mapReady = ref(false)
const mapConfig = ref<DrillMapConfig>({ ...DEFAULT_MAP_CONFIG, ...props.config })

const canGoBack = computed(() => mapStateManager.canGoBack())
const canGoHome = computed(() => mapStateManager.canGoHome())
const currentLevelName = computed(() => LEVEL_NAMES[mapState.value.level])

// 加载当前地图
const loadCurrentMap = async () => {
  try {
    setLoading(true)
    error.value = null
    mapReady.value = false

    const { adcode, currentArea } = mapState.value
    console.log(`🗺️ 正在加载地图: ${currentArea} (${adcode})`)

    // 1. 加载地图数据
    const geoData = await mapDataManager.loadMapData(adcode)

    // 2. 注册地图到ECharts
    mapDataManager.registerMap(currentArea, geoData)

    // 3. 验证地图是否注册成功
    const isRegistered = await mapDataManager.verifyMapRegistration(currentArea)
    if (!isRegistered) {
      throw new Error(`地图注册失败: ${currentArea}`)
    }

    // 4. 设置地图就绪状态
    mapReady.value = true
    console.log(`✅ 地图加载成功: ${currentArea}`)
  } catch (err) {
    const message = err instanceof Error ? err.message : '地图加载失败'
    console.error('❌ 地图加载失败:', err)
    error.value = message
    mapReady.value = false
  } finally {
    setLoading(false)
  }
}

// 检查下钻权限
const isAllowedToDrill = (areaName: string, targetLevel: string): boolean => {
  switch (targetLevel) {
    case 'province':
      return !mapConfig.value.allowedProvinces || mapConfig.value.allowedProvinces.length === 0 || mapConfig.value.allowedProvinces.includes(areaName)
    case 'city':
      return !mapConfig.value.allowedCities || mapConfig.value.allowedCities.length === 0 || mapConfig.value.allowedCities.includes(areaName)
    case 'county':
      return !mapConfig.value.allowedCounties || mapConfig.value.allowedCounties.length === 0 || mapConfig.value.allowedCounties.includes(areaName)
    default:
      return true
  }
}

// 处理地图点击事件
const handleMapClick = async (params: EChartsClickParams) => {
  try {
    const { name } = params
    console.log(`🖱️ 地图点击: ${name}`)

    // 检查是否可以下钻
    const nextLevel = NEXT_LEVEL[mapState.value.level]
    if (!nextLevel) {
      console.log('⚠️ 已达到最大下钻层级')
      error.value = '已达到最大下钻层级'
      return
    }

    // 检查下钻权限
    if (!isAllowedToDrill(name, nextLevel)) {
      console.log(`⚠️ 区域 "${name}" 不允许下钻`)
      error.value = `区域 "${name}" 不允许下钻`
      return
    }

    // 通知父组件
    emit('area-click', name, nextLevel)

    setLoading(true)
    error.value = null
    mapReady.value = false

    // 获取下级信息
    const nextLevelInfo = await mapDataManager.getNextLevel(mapState.value.adcode, name)

    // 加载下级地图数据
    const geoData = await mapDataManager.loadMapData(nextLevelInfo.adcode)

    // 注册地图
    mapDataManager.registerMap(name, geoData)

    // 验证地图注册
    const isRegistered = await mapDataManager.verifyMapRegistration(name)
    if (!isRegistered) {
      throw new Error(`地图注册失败: ${name}`)
    }

    // 更新状态管理器
    mapStateManager.drillDown(name, nextLevelInfo.adcode, nextLevelInfo.level)

    // 设置地图就绪
    mapReady.value = true

    console.log(`🎉 下钻完成: ${name}`)
  } catch (err) {
    const message = err instanceof Error ? err.message : '下钻失败'
    console.error('❌ 下钻过程失败:', err)
    error.value = `下钻失败: ${message}`
    mapReady.value = false
  } finally {
    setLoading(false)
  }
}

// 处理面包屑点击
const handleBreadcrumbClick = async (index: number) => {
  try {
    setLoading(true)
    error.value = null
    mapReady.value = false
    mapStateManager.navigateToBreadcrumb(index)
  } catch (err) {
    const message = err instanceof Error ? err.message : '导航失败'
    error.value = message
    mapReady.value = false
  }
}

// 处理返回上级
const handleGoBack = async () => {
  try {
    setLoading(true)
    error.value = null
    mapReady.value = false
    mapStateManager.goBack()
  } catch (err) {
    const message = err instanceof Error ? err.message : '返回失败'
    error.value = message
    mapReady.value = false
  }
}

// 处理返回首页
const handleGoHome = async () => {
  try {
    setLoading(true)
    error.value = null
    mapReady.value = false
    mapStateManager.goHome()
  } catch (err) {
    const message = err instanceof Error ? err.message : '返回首页失败'
    error.value = message
    mapReady.value = false
  }
}

// 重试处理
const handleRetry = () => {
  console.log('🔄 用户手动重试加载地图')
  error.value = null
  mapReady.value = false
  loadCurrentMap()
}

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return

  // 销毁现有实例
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }

  // 创建新实例
  chartInstance = echarts.init(chartRef.value)

  // 绑定点击事件
  chartInstance.on('click', (params: any) => {
    if (params.componentType === 'series' && params.seriesType === 'map') {
      handleMapClick(params as EChartsClickParams)
    }
  })

  console.log('📊 地图图表初始化成功')
}

// 更新图表配置
const updateChartOption = () => {
  if (!chartInstance || !mapReady.value) return

  const option = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(50, 50, 50, 0.9)',
      borderColor: '#ccc',
      borderWidth: 1,
      textStyle: {
        color: '#fff',
        fontSize: 12
      },
      formatter: (params: any) => {
        const { name, value } = params
        return `
          <div style="padding: 5px;">
            <div style="font-weight: bold; margin-bottom: 5px;">${name}</div>
            ${value !== undefined ? `<div>数值: ${value}</div>` : ''}
            <div style="font-size: 10px; color: #ccc; margin-top: 5px;">
              点击查看下级区域
            </div>
          </div>
        `
      }
    },

    visualMap: props.data.some(item => item.value > 0) ? {
      type: 'continuous',
      left: 'left',
      top: 'bottom',
      text: ['高', '低'],
      textStyle: {
        color: '#333'
      },
      inRange: {
        color: ['#e6f3ff', '#2d8cf0']
      },
      calculable: true,
      orient: 'horizontal',
      itemWidth: 15,
      itemHeight: 100
    } : undefined,

    series: [{
      type: 'map',
      map: mapState.value.currentArea,
      data: props.data,
      roam: true,
      scaleLimit: {
        min: 0.8,
        max: 5
      },
      emphasis: MAP_STYLES.emphasis,
      select: MAP_STYLES.select,
      itemStyle: MAP_STYLES.normal.itemStyle,
      label: {
        ...MAP_STYLES.normal.label,
        show: mapState.value.level !== 'county' // 县级时不显示标签
      },
      selectedMode: 'single',
      animationDuration: TIMEOUTS.ANIMATION_DURATION
    }]
  }

  chartInstance.setOption(option, true)
  console.log(`🎨 地图配置已更新: ${mapState.value.currentArea}`)
}

// 设置loading状态
const setLoading = (value: boolean) => {
  loading.value = value
  if (!value && chartInstance && mapReady.value) {
    // Loading结束后更新图表
    updateChartOption()
  }
}

// 状态监听器
const unsubscribe = mapStateManager.addListener((newState) => {
  const prevAdcode = mapState.value.adcode
  mapState.value = newState
  emit('state-change', newState)

  // 如果地区编码发生变化，重新加载地图
  if (newState.adcode !== prevAdcode) {
    loadCurrentMap()
  }
})

// 监听数据变化
watch(() => props.data, () => {
  if (mapReady.value) {
    updateChartOption()
  }
}, { deep: true })

// 窗口大小变化
const handleResize = () => {
  chartInstance?.resize()
}

onMounted(() => {
  initChart()
  loadCurrentMap()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  unsubscribe()
  window.removeEventListener('resize', handleResize)
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})
</script>
