<template>
  <Card>
    <CardHeader>
      <h3 class="text-lg font-semibold">工程施工</h3>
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
              <TableHead>工程名称</TableHead>
              <TableHead>施工单位</TableHead>
              <TableHead>计划进度</TableHead>
              <TableHead>实际进度</TableHead>
              <TableHead>完成率</TableHead>
              <TableHead>负责人</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="(item, index) in engineeringData" :key="item.id" class="hover:bg-gray-50">
              <TableCell class="font-medium">{{ index + 1 }}</TableCell>
              <TableCell>{{ item.name }}</TableCell>
              <TableCell>{{ item.contractor }}</TableCell>
              <TableCell>{{ item.plannedProgress }}%</TableCell>
              <TableCell>{{ item.actualProgress }}%</TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <div class="flex-1 bg-gray-200 rounded-full h-2 max-w-[100px]">
                    <div
                      class="h-2 rounded-full transition-all"
                      :class="item.completionRate >= 90 ? 'bg-green-500' : item.completionRate >= 70 ? 'bg-yellow-500' : 'bg-red-500'"
                      :style="{ width: `${item.completionRate}%` }"
                    ></div>
                  </div>
                  <span class="text-sm font-semibold">{{ item.completionRate }}%</span>
                </div>
              </TableCell>
              <TableCell>{{ item.manager }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface EngineeringItem {
  id: string
  name: string
  contractor: string
  plannedProgress: number
  actualProgress: number
  completionRate: number
  manager: string
}

const loading = ref(true)
const engineeringData = ref<EngineeringItem[]>([])

const mockData: EngineeringItem[] = [
  { id: '1', name: '风机基础施工', contractor: '中国电建', plannedProgress: 80, actualProgress: 85, completionRate: 106, manager: '张工' },
  { id: '2', name: '道路建设', contractor: '路桥集团', plannedProgress: 90, actualProgress: 88, completionRate: 98, manager: '李经理' },
  { id: '3', name: '升压站土建', contractor: '建工集团', plannedProgress: 70, actualProgress: 75, completionRate: 107, manager: '王主管' },
  { id: '4', name: '电缆敷设', contractor: '电力安装公司', plannedProgress: 60, actualProgress: 42, completionRate: 70, manager: '赵工' },
  { id: '5', name: '设备安装调试', contractor: '金风科技', plannedProgress: 50, actualProgress: 55, completionRate: 110, manager: '刘总工' }
]

onMounted(() => {
  setTimeout(() => {
    engineeringData.value = mockData
    loading.value = false
  }, 500)
})
</script>
