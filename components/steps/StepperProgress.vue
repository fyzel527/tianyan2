<template>
  <div class="w-full">
    <div class="flex items-center justify-between">
      <div v-for="(step, index) in steps" :key="step.key" class="flex-1 relative">
        <!-- Step Circle -->
        <div class="flex items-center">
          <div
            :class="[
              'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
              step.status === 'done'
                ? 'bg-green-500 text-white'
                : step.status === 'current'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-500'
            ]"
          >
            <span v-if="step.status === 'done'">✓</span>
            <span v-else>{{ index + 1 }}</span>
          </div>

          <!-- Connector Line -->
          <div
            v-if="index < steps.length - 1"
            :class="[
              'flex-1 h-0.5 mx-2 transition-colors',
              step.status === 'done' ? 'bg-green-500' : 'bg-gray-200'
            ]"
          />
        </div>

        <!-- Step Label -->
        <div class="absolute top-10 left-0 text-xs text-center w-full">
          {{ step.label }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Step {
  key: string
  label: string
  status: 'done' | 'current' | 'pending'
}

interface Props {
  steps: Step[]
}

defineProps<Props>()
</script>
