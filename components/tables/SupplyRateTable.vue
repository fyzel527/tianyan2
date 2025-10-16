<template>
  <Card>
    <CardHeader>
      <h3 class="text-lg font-semibold">供应保障 (司货率)</h3>
    </CardHeader>
    <CardContent>
      <div v-if="loading" class="flex justify-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
      <div v-else class="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow class="bg-gray-50">
              <TableHead class="w-12">序号</TableHead>
              <TableHead>物资名称</TableHead>
              <TableHead>供应商</TableHead>
              <TableHead>计划数量</TableHead>
              <TableHead>实际到货</TableHead>
              <TableHead>司货率</TableHead>
              <TableHead>状态</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="(item, index) in supplyData" :key="item.id" class="hover:bg-gray-50">
              <TableCell class="font-medium">{{ index + 1 }}</TableCell>
              <TableCell>{{ item.name }}</TableCell>
              <TableCell>{{ item.supplier }}</TableCell>
              <TableCell>{{ item.planned }}</TableCell>
              <TableCell>{{ item.actual }}</TableCell>
              <TableCell>
                <span :class="[
                  'font-semibold',
                  item.rate >= 90 ? 'text-green-600' : item.rate >= 70 ? 'text-yellow-600' : 'text-red-600'
                ]">
                  {{ item.rate }}%
                </span>
              </TableCell>
              <TableCell>
                <span :class="[
                  'px-2 py-1 rounded text-xs',
                  item.status === 'normal' ? 'bg-green-100 text-green-700' :
                  item.status === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                ]">
                  {{ item.status === 'normal' ? '正常' : item.status === 'warning' ? '预警' : '延迟' }}
                </span>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface SupplyItem {
  id: string
  name: string
  supplier: string
  planned: string
  actual: string
  rate: number
  status: 'normal' | 'warning' | 'delay'
}

const loading = ref(true)
const supplyData = ref<SupplyItem[]>([])

const mockData: SupplyItem[] = [
  { id: '1', name: '风机叶片', supplier: '中材科技', planned: '120片', actual: '115片', rate: 96, status: 'normal' },
  { id: '2', name: '塔筒', supplier: '天顺风能', planned: '40套', actual: '38套', rate: 95, status: 'normal' },
  { id: '3', name: '变压器', supplier: '特变电工', planned: '5台', actual: '4台', rate: 80, status: 'warning' },
  { id: '4', name: '电缆', supplier: '远东电缆', planned: '50km', actual: '32km', rate: 64, status: 'delay' },
  { id: '5', name: '箱变', supplier: '山东电工', planned: '15台', actual: '14台', rate: 93, status: 'normal' }
]

onMounted(() => {
  setTimeout(() => {
    supplyData.value = mockData
    loading.value = false
  }, 500)
})
</script>
