<template>
  <Card>
    <CardHeader>
      <h3 class="flex items-center gap-2 text-lg font-semibold">
        <span class="text-blue-600">📊</span>
        投资情况
      </h3>
      <div class="flex gap-4 text-sm mt-2">
        <div class="flex items-center gap-2">
          <div class="w-4 h-4 bg-blue-100 rounded flex items-center justify-center">
            <span class="text-blue-600 text-xs">📈</span>
          </div>
          <span>动态投资方式1</span>
          <span class="font-bold">2,952,581</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-4 h-4 bg-blue-100 rounded flex items-center justify-center">
            <span class="text-blue-600 text-xs">📊</span>
          </div>
          <span>动态投资方式2</span>
          <span class="font-bold">1,258,674</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-4 h-4 bg-blue-100 rounded flex items-center justify-center">
            <span class="text-blue-600 text-xs">📋</span>
          </div>
          <span>投资完成率</span>
          <span class="font-bold">43%</span>
        </div>
      </div>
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
              <TableHead>合同名称</TableHead>
              <TableHead>供应商</TableHead>
              <TableHead>供应商代表</TableHead>
              <TableHead>电话</TableHead>
              <TableHead>合同签订时间</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="(contract, index) in contracts" :key="contract.id" class="hover:bg-gray-50">
              <TableCell class="font-medium">{{ index + 1 }}</TableCell>
              <TableCell>{{ contract.projectName }}</TableCell>
              <TableCell>{{ contract.company }}</TableCell>
              <TableCell>{{ contract.location }}</TableCell>
              <TableCell>{{ contract.amount.toLocaleString() }}</TableCell>
              <TableCell>{{ contract.contractDate }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface Contract {
  id: string
  projectName: string
  company: string
  location: string
  amount: number
  contractDate: string
}

const loading = ref(true)
const contracts = ref<Contract[]>([])

const mockContracts: Contract[] = [
  { id: '1', projectName: '风电设备采购合同', company: '金风科技', location: '张经理', amount: 5200000, contractDate: '2024-03-15' },
  { id: '2', projectName: '光伏组件采购', company: '隆基绿能', location: '李工', amount: 3800000, contractDate: '2024-03-20' },
  { id: '3', projectName: '电缆敷设工程', company: '远东电缆', location: '王主管', amount: 1500000, contractDate: '2024-04-01' },
  { id: '4', projectName: '升压站建设', company: '中国电建', location: '赵总', amount: 8900000, contractDate: '2024-04-10' },
  { id: '5', projectName: '道路施工合同', company: '路桥集团', location: '刘经理', amount: 2100000, contractDate: '2024-04-15' }
]

onMounted(() => {
  setTimeout(() => {
    contracts.value = mockContracts
    loading.value = false
  }, 500)
})
</script>
