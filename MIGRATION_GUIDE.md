# React → Vue 迁移指南

本文档详细说明如何将现有React (Next.js)代码迁移到Vue 3 (Nuxt 3)。

## 📋 迁移检查清单

### 阶段1: 准备工作
- [x] 创建新的Vue项目目录
- [x] 安装Nuxt 3和核心依赖
- [x] 配置TypeScript和Tailwind CSS
- [x] 设置项目结构

### 阶段2: 基础设施
- [x] 迁移全局样式和主题变量
- [x] 配置路由系统
- [x] 设置状态管理(Pinia)
- [x] 配置环境变量

### 阶段3: 组件迁移
- [x] UI基础组件 (Card, Button等)
- [x] 布局组件 (Header, Sidebar)
- [x] 业务组件 (KPI卡片, Stepper)
- [x] 图表组件 (ECharts)
- [ ] 表格组件
- [ ] 视频组件

### 阶段4: 功能实现
- [ ] API接口层
- [ ] 数据库集成
- [ ] 权限系统
- [ ] 测试和优化

## 🔄 核心概念映射

### 1. 组件定义

**React (TSX):**
```tsx
interface Props {
  title: string
  value: number
}

export function KpiCard({ title, value }: Props) {
  return <div>{title}: {value}</div>
}
```

**Vue (SFC):**
```vue
<template>
  <div>{{ title }}: {{ value }}</div>
</template>

<script setup lang="ts">
interface Props {
  title: string
  value: number
}

defineProps<Props>()
</script>
```

### 2. 响应式数据

**React:**
```tsx
const [count, setCount] = useState(0)
const [user, setUser] = useState({ name: '' })
```

**Vue:**
```ts
const count = ref(0)
const user = reactive({ name: '' })

// 或使用 ref
const user = ref({ name: '' })
```

### 3. 副作用处理

**React:**
```tsx
useEffect(() => {
  // 挂载时执行
  fetchData()

  return () => {
    // 卸载时清理
    cleanup()
  }
}, [dependency])
```

**Vue:**
```ts
// 挂载时执行
onMounted(() => {
  fetchData()
})

// 卸载时清理
onUnmounted(() => {
  cleanup()
})

// 监听依赖变化
watch(() => dependency, () => {
  fetchData()
})
```

### 4. 计算属性

**React:**
```tsx
const fullName = useMemo(() => {
  return `${firstName} ${lastName}`
}, [firstName, lastName])
```

**Vue:**
```ts
const fullName = computed(() => {
  return `${firstName.value} ${lastName.value}`
})
```

### 5. 事件处理

**React:**
```tsx
const handleClick = useCallback(() => {
  console.log('clicked')
}, [])

<button onClick={handleClick}>Click</button>
```

**Vue:**
```ts
const handleClick = () => {
  console.log('clicked')
}

<button @click="handleClick">Click</button>
```

## 🎨 样式迁移

### Tailwind CSS类名
**完全相同,无需修改:**
```html
<!-- React & Vue 都可用 -->
<div class="flex items-center gap-4 p-6 rounded-lg bg-white dark:bg-gray-800">
```

### 动态类名
**React:**
```tsx
<div className={cn(
  "base-class",
  isActive && "active-class",
  variant === 'primary' ? 'text-blue-500' : 'text-gray-500'
)} />
```

**Vue:**
```vue
<div :class="cn(
  'base-class',
  isActive && 'active-class',
  variant === 'primary' ? 'text-blue-500' : 'text-gray-500'
)" />
```

### 内联样式
**React:**
```tsx
<div style={{
  height: '600px',
  background: `linear-gradient(to bottom, ${startColor}, ${endColor})`
}} />
```

**Vue:**
```vue
<div :style="{
  height: '600px',
  background: `linear-gradient(to bottom, ${startColor}, ${endColor})`
}" />
```

## 📦 状态管理迁移

### Zustand → Pinia

**React (Zustand):**
```ts
// store.ts
import { create } from 'zustand'

interface FilterState {
  searchTerm: string
  setSearchTerm: (term: string) => void
}

export const useFilterStore = create<FilterState>((set) => ({
  searchTerm: '',
  setSearchTerm: (term) => set({ searchTerm: term })
}))

// 使用
const { searchTerm, setSearchTerm } = useFilterStore()
```

**Vue (Pinia):**
```ts
// stores/filter.ts
import { defineStore } from 'pinia'

interface FilterState {
  searchTerm: string
}

export const useFilterStore = defineStore('filter', {
  state: (): FilterState => ({
    searchTerm: ''
  }),

  actions: {
    setSearchTerm(term: string) {
      this.searchTerm = term
    }
  },

  getters: {
    hasSearch: (state) => !!state.searchTerm
  }
})

// 使用
const filterStore = useFilterStore()
filterStore.setSearchTerm('keyword')
```

## 🌐 路由迁移

### Next.js App Router → Nuxt Pages

**React (Next.js):**
```
app/
├── page.tsx           # /
├── about/
│   └── page.tsx      # /about
└── users/
    └── [id]/
        └── page.tsx  # /users/:id
```

**Vue (Nuxt):**
```
pages/
├── index.vue         # /
├── about.vue         # /about
└── users/
    └── [id].vue      # /users/:id
```

### 导航

**React:**
```tsx
import { useRouter } from 'next/navigation'

const router = useRouter()
router.push('/about')

// 或
import Link from 'next/link'
<Link href="/about">About</Link>
```

**Vue:**
```ts
const router = useRouter()
router.push('/about')

// 或
<NuxtLink to="/about">About</NuxtLink>
```

## 📊 图表组件迁移 (ECharts)

### React版本
```tsx
import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

export default function Chart() {
  const chartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const chart = echarts.init(chartRef.current!)
    chart.setOption({
      // 配置...
    })

    const handleResize = () => chart.resize()
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
    }
  }, [])

  return <div ref={chartRef} className="w-full h-80" />
}
```

### Vue版本
```vue
<template>
  <div ref="chartRef" class="w-full h-80" />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const chartRef = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null

onMounted(() => {
  if (!chartRef.value) return

  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption({
    // 配置...
  })

  const handleResize = () => chartInstance?.resize()
  window.addEventListener('resize', handleResize)

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    chartInstance?.dispose()
  })
})
</script>
```

**✅ 关键点:**
- ECharts配置对象完全相同,可以100%复用
- 只需改变组件生命周期钩子

## 🔌 API请求

### React Query → VueQuery

**React:**
```tsx
import { useQuery } from '@tanstack/react-query'

export default function Component() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['contracts'],
    queryFn: fetchContracts
  })

  if (isLoading) return <LoadingSkeleton />
  if (error) return <ErrorMessage />

  return <div>{data.map(...)}</div>
}
```

**Vue:**
```vue
<template>
  <div v-if="isLoading">加载中...</div>
  <div v-else-if="error">加载失败</div>
  <div v-else>{{ data }}</div>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'

const { data, isLoading, error } = useQuery({
  queryKey: ['contracts'],
  queryFn: fetchContracts
})
</script>
```

## 🎯 常见模式迁移

### 1. 表单处理

**React (react-hook-form):**
```tsx
import { useForm } from 'react-hook-form'

const { register, handleSubmit } = useForm()

<form onSubmit={handleSubmit(onSubmit)}>
  <input {...register('name')} />
</form>
```

**Vue (VeeValidate 或原生):**
```vue
<script setup lang="ts">
const form = reactive({ name: '' })

const handleSubmit = () => {
  console.log(form.name)
}
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <input v-model="form.name" />
  </form>
</template>
```

### 2. 条件渲染

**React:**
```tsx
{isLoading && <Spinner />}
{!isLoading && data && <DataView data={data} />}
{error && <ErrorMessage error={error} />}
```

**Vue:**
```vue
<Spinner v-if="isLoading" />
<DataView v-else-if="!isLoading && data" :data="data" />
<ErrorMessage v-else-if="error" :error="error" />
```

### 3. 列表渲染

**React:**
```tsx
{items.map((item, index) => (
  <div key={item.id}>
    {index + 1}. {item.name}
  </div>
))}
```

**Vue:**
```vue
<div v-for="(item, index) in items" :key="item.id">
  {{ index + 1 }}. {{ item.name }}
</div>
```

### 4. 子组件通信

**React (Props + Callback):**
```tsx
// Parent
<Child onUpdate={handleUpdate} />

// Child
<button onClick={() => props.onUpdate(data)}>
```

**Vue (Props + Emit):**
```vue
<!-- Parent -->
<Child @update="handleUpdate" />

<!-- Child -->
<script setup lang="ts">
const emit = defineEmits<{
  update: [data: any]
}>()

<button @click="emit('update', data)">
```

### 5. Context/Provide

**React:**
```tsx
const ThemeContext = createContext('light')

// Provider
<ThemeContext.Provider value="dark">
  <Child />
</ThemeContext.Provider>

// Consumer
const theme = useContext(ThemeContext)
```

**Vue:**
```ts
// Provider
provide('theme', 'dark')

// Consumer
const theme = inject('theme')
```

## 🛠️ 工具函数迁移

### cn() 工具
**两者完全相同:**
```ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

## 🚀 部署差异

### Next.js
```bash
npm run build
npm run start
# 或
npm run build && npx serve out
```

### Nuxt
```bash
npm run build
npm run preview
# 或
npm run generate  # 静态生成
```

## 📝 注意事项

### 1. Ref访问
**React:** `ref.current`
**Vue:** `ref.value`

### 2. 组件命名
**React:** 任意大写开头
**Vue:** PascalCase或kebab-case

### 3. 插槽 vs Children
**React:**
```tsx
<Card>
  <div>Children content</div>
</Card>
```

**Vue:**
```vue
<Card>
  <template #default>
    <div>Slot content</div>
  </template>
</Card>
```

### 4. 事件修饰符
**React:** 需手动处理
**Vue:** 内置修饰符
```vue
<form @submit.prevent="handleSubmit">
<input @keyup.enter="search">
<div @click.stop="handleClick">
```

## 🔍 调试技巧

### React DevTools → Vue DevTools
- 安装Vue DevTools浏览器插件
- 查看组件树、状态、事件
- 时间旅行调试(Pinia)

### 常用调试命令
```ts
// Vue
console.log(toRaw(reactiveObj))  // 查看原始对象
console.log(unref(refValue))     // 解包ref

// React
console.log(JSON.stringify(state))
```

## 📚 学习资源

- [Vue 3 官方文档](https://vuejs.org/)
- [Nuxt 3 官方文档](https://nuxt.com/)
- [Pinia 文档](https://pinia.vuejs.org/)
- [Vue & React 差异对比](https://vuejs.org/guide/extras/composition-api-faq.html)

## ✅ 迁移验收标准

### 功能完整性
- [ ] 所有页面可访问
- [ ] 所有交互功能正常
- [ ] 数据展示正确
- [ ] API调用成功

### 视觉一致性
- [ ] 布局完全一致
- [ ] 样式100%还原
- [ ] 响应式表现相同
- [ ] 动画效果一致

### 性能指标
- [ ] 首屏加载 < 3s
- [ ] 交互响应 < 100ms
- [ ] 包体积 < 500KB
- [ ] Lighthouse评分 > 90

### 代码质量
- [ ] TypeScript类型完整
- [ ] ESLint无错误
- [ ] 单元测试覆盖率 > 80%
- [ ] 无控制台错误/警告
