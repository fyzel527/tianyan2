<template>
  <Card class="w-full">
    <CardHeader>
      <div class="flex items-center justify-between">
        <div>
          <h3 class="flex items-center gap-2 text-xl font-semibold">
            {{ alarm.alarm_title }}
            <n-tag
              :type="levelColors[alarm.alarm_level]"
              size="small"
            >
              {{ levelTexts[alarm.alarm_level] }}
            </n-tag>
          </h3>
          <p class="mt-1 text-sm text-gray-500">
            {{ alarm.camera.camera_name }} - {{ alarm.camera.location }}
          </p>
        </div>

        <!-- SLA状态 -->
        <div class="text-sm">
          <n-tag
            v-if="isTimeout"
            type="error"
            size="small"
          >
            <template #icon>
              <n-icon :component="AlertCircle" />
            </template>
            已超时
          </n-tag>
          <n-tag
            v-else-if="timeRemaining < 30"
            type="warning"
            size="small"
          >
            <template #icon>
              <n-icon :component="Clock" />
            </template>
            剩余 {{ timeRemaining }} 分钟
          </n-tag>
          <n-tag
            v-else
            type="default"
            size="small"
          >
            <template #icon>
              <n-icon :component="Clock" />
            </template>
            剩余 {{ timeRemaining }} 分钟
          </n-tag>
        </div>
      </div>
    </CardHeader>

    <CardContent class="space-y-4">
      <!-- 告警详情 -->
      <div class="p-4 bg-gray-50 rounded-lg">
        <p class="text-sm text-gray-500">告警描述</p>
        <p class="mt-1">{{ alarm.alarm_description }}</p>
        <p class="mt-2 text-xs text-gray-400">
          触发时间: {{ formatDate(alarm.triggered_at) }}
        </p>
      </div>

      <!-- 成功提示 -->
      <n-alert
        v-if="success"
        type="success"
        title="提交成功"
      >
        整改证据已提交,等待审核
      </n-alert>

      <!-- 错误提示 -->
      <n-alert
        v-if="error"
        type="error"
        :title="error"
        closable
        @close="error = null"
      />

      <!-- 整改表单 -->
      <template v-if="!success">
        <n-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          label-placement="top"
        >
          <n-form-item label="整改措施" path="measuresTaken">
            <n-input
              v-model:value="formData.measuresTaken"
              type="textarea"
              placeholder="详细描述采取的整改措施..."
              :rows="4"
            />
          </n-form-item>

          <n-form-item label="责任人" path="responsiblePerson">
            <n-input
              v-model:value="formData.responsiblePerson"
              placeholder="填写整改责任人姓名"
            />
          </n-form-item>

          <n-form-item label="整改证据图片">
            <n-upload
              v-model:file-list="fileList"
              multiple
              :max="5"
              list-type="image-card"
              accept="image/*"
              @change="handleFileChange"
            >
              <n-button>
                <template #icon>
                  <n-icon :component="Upload" />
                </template>
                选择图片
              </n-button>
            </n-upload>
            <p v-if="fileList.length > 0" class="mt-1 text-sm text-gray-500">
              已选择 {{ fileList.length }} 张图片
            </p>
          </n-form-item>
        </n-form>
      </template>
    </CardContent>

    <div v-if="!success" class="p-6 pt-0">
      <n-button
        type="primary"
        block
        :loading="isSubmitting"
        :disabled="!canSubmit"
        @click="handleSubmit"
      >
        {{ isSubmitting ? '提交中...' : '提交整改证据' }}
      </n-button>
    </div>
  </Card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useMessage } from 'naive-ui'
import type { FormInst, FormRules, UploadFileInfo } from 'naive-ui'
import { Upload, Clock, AlertCircle } from '@vicons/tabler'

interface AlarmHandlerProps {
  alarm: {
    _id: string
    alarm_id: string
    alarm_type: string
    alarm_level: 'high' | 'medium' | 'low'
    alarm_title: string
    alarm_description: string
    triggered_at: string
    camera: {
      camera_name: string
      location: string
    }
    processing_workflow: {
      status: string
      sla_deadline: string
      assigned_to?: string
    }
  }
}

const props = defineProps<AlarmHandlerProps>()
const emit = defineEmits<{
  resolved: []
}>()

const authStore = useAuthStore()
const message = useMessage()
const formRef = ref<FormInst | null>(null)

// 表单数据
const formData = ref({
  measuresTaken: '',
  responsiblePerson: ''
})

const fileList = ref<UploadFileInfo[]>([])
const isSubmitting = ref(false)
const error = ref<string | null>(null)
const success = ref(false)

// 告警级别配置
const levelColors = {
  high: 'error',
  medium: 'warning',
  low: 'default'
} as const

const levelTexts = {
  high: '高危',
  medium: '中危',
  low: '低危'
}

// 表单验证规则
const rules: FormRules = {
  measuresTaken: {
    required: true,
    message: '请填写整改措施',
    trigger: 'blur'
  },
  responsiblePerson: {
    required: true,
    message: '请填写责任人',
    trigger: 'blur'
  }
}

// SLA状态计算
const slaDeadline = computed(() => new Date(props.alarm.processing_workflow.sla_deadline))
const isTimeout = computed(() => slaDeadline.value < new Date())
const timeRemaining = computed(() =>
  Math.floor((slaDeadline.value.getTime() - Date.now()) / 60000)
)

// 是否可以提交
const canSubmit = computed(() => {
  return formData.value.measuresTaken.trim() !== '' &&
         formData.value.responsiblePerson.trim() !== ''
})

// 格式化日期
const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 处理文件变化
const handleFileChange = (options: { fileList: UploadFileInfo[] }) => {
  fileList.value = options.fileList
}

// 提交整改证据
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch {
    return
  }

  isSubmitting.value = true
  error.value = null

  try {
    // TODO: 上传图片到服务器
    const imageUrls: string[] = []

    // 提交整改证据
    const response = await fetch('/api/alarms/resolve', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authStore.token}`
      },
      body: JSON.stringify({
        alarmId: props.alarm._id,
        measuresTaken: formData.value.measuresTaken,
        responsiblePerson: formData.value.responsiblePerson,
        evidenceImages: imageUrls
      })
    })

    const result = await response.json()

    if (!result.success) {
      throw new Error(result.error || '提交失败')
    }

    success.value = true
    message.success('整改证据提交成功')
    emit('resolved')

  } catch (err: any) {
    error.value = err.message || '提交失败,请重试'
    message.error(error.value)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.space-y-4 > * + * {
  margin-top: 1rem;
}
</style>
