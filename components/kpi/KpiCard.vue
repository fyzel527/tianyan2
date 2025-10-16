<template>
  <div class="relative rounded-2xl border bg-gradient-to-b from-white via-[#F7FAFF] to-[#ECF3FF] border-[#E6EDF8] p-5 md:p-6 hover:shadow-sm hover:border-[#D7E2F5] transition-all duration-200 dark:from-slate-900 dark:via-slate-850 dark:to-slate-800 dark:border-slate-700">
    <!-- Title -->
    <h4 class="text-xs md:text-sm text-[#2A3B5A] font-medium mb-2 dark:text-slate-300">{{ title }}</h4>

    <!-- Value and Unit -->
    <div class="flex items-baseline">
      <span class="text-3xl md:text-4xl font-semibold text-[#0F172A] dark:text-slate-100">{{ value }}</span>
      <span v-if="unit" class="ml-2 align-baseline text-sm text-[#667085] dark:text-slate-400">{{ unit }}</span>
    </div>

    <!-- Decorative Icon/Illustration in bottom right -->
    <div class="absolute bottom-4 right-4 pointer-events-none" aria-hidden="true">
      <slot name="icon">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" class="opacity-60">
          <rect x="8" y="16" width="32" height="20" rx="4" fill="#9DBBFF" fill-opacity="0.3" />
          <rect x="12" y="20" width="24" height="2" rx="1" fill="#9DBBFF" fill-opacity="0.5" />
          <rect x="12" y="24" width="16" height="2" rx="1" fill="#9DBBFF" fill-opacity="0.4" />
          <circle cx="36" cy="12" r="6" fill="#9DBBFF" fill-opacity="0.2" />
        </svg>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title: string
  value: string | number
  unit?: string
}

defineProps<Props>()
</script>
