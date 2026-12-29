<script setup lang="ts">
import type { TransactionResource } from '~/composables/useTransactions'

defineProps<{
  transaction: TransactionResource
}>()

const emit = defineEmits<{
  delete: [id: number]
}>()
</script>

<template>
  <div class="p-4 flex items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-gray-900/50 transition">
    <div class="min-w-0 flex-1 space-y-1">
      <div class="flex items-center gap-2 flex-wrap">
        <span class="font-medium truncate">{{ transaction.title }}</span>

        <UBadge
            v-if="transaction.expense_category"
            size="xs"
            variant="subtle"
            :style="transaction.expense_category.color ? { color: transaction.expense_category.color } : undefined"
        >
          {{ transaction.expense_category.name }}
        </UBadge>

        <UBadge
            v-else-if="transaction.income_category"
            size="xs"
            color="success"
            variant="subtle"
        >
          {{ transaction.income_category.name }}
        </UBadge>

        <UBadge v-else-if="transaction.type === 'transfer'" size="xs" color="info" variant="subtle">
          Перевод
        </UBadge>
      </div>

      <div class="text-xs text-gray-500 flex items-center gap-2 flex-wrap">
        <span>{{ transaction.account.name }}</span>
        <span v-if="transaction.transfer_to_account">→ {{ transaction.transfer_to_account.name }}</span>
        <span>•</span>
        <span>{{ formatDateRu(transaction.transaction_date) }}</span>
        <span v-if="transaction.description" class="truncate max-w-xs">— {{ transaction.description }}</span>
      </div>
    </div>

    <div class="flex items-center gap-3 shrink-0">
      <span
          class="font-semibold tabular-nums"
          :class="{
          'text-green-600 dark:text-green-400': transaction.type === 'income',
          'text-red-600 dark:text-red-400': transaction.type === 'expense',
          'text-gray-700 dark:text-gray-300': transaction.type === 'transfer'
        }"
      >
        {{ formatTransactionAmount(transaction.amount, transaction.type) }}
      </span>

      <UButton
          icon="i-heroicons-trash"
          size="xs"
          variant="ghost"
          color="neutral"
          title="Удалить"
          @click="emit('delete', transaction.id)"
      />
    </div>
  </div>
</template>
