<script setup lang="ts">
import type { TransactionType } from '~/composables/useTransactions'

defineProps<{
  modelValue: TransactionType | 'all'
}>()

const emit = defineEmits<{
  'update:modelValue': [value: TransactionType | 'all']
}>()

const tabs: { label: string; value: TransactionType | 'all' }[] = [
  { label: 'Все', value: 'all' },
  { label: 'Расходы', value: 'expense' },
  { label: 'Доходы', value: 'income' },
  { label: 'Переводы', value: 'transfer' }
]
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <UButton
        v-for="tab in tabs"
        :key="tab.value"
        :variant="modelValue === tab.value ? 'solid' : 'soft'"
        :color="modelValue === tab.value ? 'primary' : 'neutral'"
        size="sm"
        @click="emit('update:modelValue', tab.value)"
    >
      {{ tab.label }}
    </UButton>
  </div>
</template>
