<template>
  <Card>
    <CardHeader>
      <h3 class="text-base text-gray-900 dark:text-gray-100">项目整体进度</h3>
    </CardHeader>
    <CardContent>
      <div ref="chartRef" class="w-full h-80" />
      <div class="flex justify-center mt-4 space-x-8">
        <!-- Progress Lines Legend -->
        <div class="flex items-center space-x-4">
          <div class="flex items-center space-x-2">
            <div class="flex items-center">
              <div class="w-3 h-3 rounded-full bg-blue-500"></div>
              <div class="w-4 h-0.5 bg-blue-500 ml-1"></div>
            </div>
            <span class="text-sm text-gray-600">计划进度</span>
          </div>
          <div class="flex items-center space-x-2">
            <div class="flex items-center">
              <div class="w-3 h-3 rounded-full bg-green-500"></div>
              <div class="w-4 h-0.5 bg-green-500 ml-1"></div>
            </div>
            <span class="text-sm text-gray-600">实际进度</span>
          </div>
        </div>

        <!-- Status Colors Legend -->
        <div class="flex items-center space-x-4">
          <div class="flex items-center space-x-2">
            <div class="w-3 h-3 rounded bg-red-400"></div>
            <span class="text-sm text-gray-600">延期</span>
          </div>
          <div class="flex items-center space-x-2">
            <div class="w-3 h-3 rounded bg-blue-500"></div>
            <span class="text-sm text-gray-600">超前</span>
          </div>
          <div class="flex items-center space-x-2">
            <div class="w-3 h-3 rounded bg-green-500"></div>
            <span class="text-sm text-gray-600">正常</span>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const chartRef = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null

onMounted(() => {
  if (!chartRef.value) return

  chartInstance = echarts.init(chartRef.value)

  // Generate mock data for the chart
  const dates = []
  const plannedData = []
  const actualData = []

  for (let i = 0; i < 30; i++) {
    const date = new Date(2024, 0, i + 1)
    dates.push(date.toISOString().split('T')[0])
    plannedData.push(Math.min(100, 10 + i * 3))
    actualData.push(Math.min(100, 8 + i * 2.8 + Math.random() * 5))
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        formatter: (value: string) => {
          const date = new Date(value)
          return `${date.getMonth() + 1}-${date.getDate()}`
        },
      },
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: {
        formatter: '{value}%',
      },
    },
    series: [
      {
        name: '计划进度',
        type: 'line',
        data: plannedData,
        smooth: true,
        lineStyle: {
          color: '#1890ff',
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
              { offset: 1, color: 'rgba(24, 144, 255, 0.1)' },
            ],
          },
        },
      },
      {
        name: '实际进度',
        type: 'line',
        data: actualData,
        smooth: true,
        lineStyle: {
          color: '#52c41a',
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(82, 196, 26, 0.3)' },
              { offset: 1, color: 'rgba(82, 196, 26, 0.1)' },
            ],
          },
        },
      },
    ],
  }

  chartInstance.setOption(option)

  const handleResize = () => {
    chartInstance?.resize()
  }

  window.addEventListener('resize', handleResize)

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    chartInstance?.dispose()
  })
})
</script>
