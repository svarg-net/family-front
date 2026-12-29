<script setup lang="ts">
import type { TransactionResource } from '~/composables/useTransactions'

definePageMeta({
  middleware: 'auth',
  layout: 'app'
})

const isCreateOpen = ref(false)
const editingTransaction = ref<TransactionResource | null>(null)
const isEditOpen = computed({
  get: () => !!editingTransaction.value,
  set: (val: boolean) => {
    if (!val) editingTransaction.value = null
  }
})

const {
  selectedType,
  transactions,
  pending,
  createTransaction,
  updateTransaction,
  deleteTransaction
} = useTransactions()

const tabs = [
  { label: 'Все', value: 'all' },
  { label: 'Расходы', value: 'expense' },
  { label: 'Доходы', value: 'income' },
  { label: 'Переводы', value: 'transfer' }
] as const

const typeLabels: Record<string, { label: string; color: 'error' | 'success' | 'info' }> = {
  expense: { label: 'Расход', color: 'error' },
  income: { label: 'Доход', color: 'success' },
  transfer: { label: 'Перевод', color: 'info' }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

async function handleDelete(tx: TransactionResource) {
  if (!window.confirm(`Удалить операцию «${tx.title}»?`)) return
  await deleteTransaction(tx.id)
}
</script>

<template>
  <UContainer class="py-8 space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold">Транзакции</h1>
        <p class="text-sm text-gray-500">История доходов, расходов и переводов</p>
      </div>
      <UButton icon="i-heroicons-plus" @click="isCreateOpen = true">
        Новая операция
      </UButton>
    </div>

    <!-- Фильтр по типу -->
    <div class="flex gap-2 flex-wrap">
      <UButton
          v-for="tab in tabs"
          :key="tab.value"
          size="sm"
          :variant="selectedType === tab.value ? 'solid' : 'soft'"
          :color="selectedType === tab.value ? 'primary' : 'neutral'"
          @click="selectedType = tab.value"
      >
        {{ tab.label }}
      </UButton>
    </div>

    <!-- Список -->
    <UCard>
      <div v-if="pending" class="py-10 text-center text-gray-500">
        Загрузка операций...
      </div>

      <div v-else-if="!transactions.length" class="py-10 text-center space-y-3">
        <p class="text-gray-500">Операций пока нет</p>
        <UButton variant="soft" @click="isCreateOpen = true">
          Добавить первую операцию
        </UButton>
      </div>

      <div v-else class="divide-y divide-gray-200 dark:divide-gray-800">
        <div
            v-for="tx in transactions"
            :key="tx.id"
            class="py-3.5 flex items-center justify-between gap-4"
        >
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <p class="font-medium truncate">{{ tx.title }}</p>
              <UBadge size="xs" variant="subtle" :color="typeLabels[tx.type]?.color">
                {{ typeLabels[tx.type]?.label }}
              </UBadge>
            </div>

            <div class="text-xs text-gray-500 flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
              <span>{{ formatDate(tx.transaction_date) }}</span>
              <span>•</span>
              <span>{{ tx.account.name }}</span>
              <template v-if="tx.type === 'transfer' && tx.transfer_to_account">
                <span>→</span>
                <span>{{ tx.transfer_to_account.name }}</span>
              </template>
              <template v-else-if="tx.expense_category">
                <span>•</span>
                <span>{{ tx.expense_category.name }}</span>
              </template>
              <template v-else-if="tx.income_category">
                <span>•</span>
                <span>{{ tx.income_category.name }}</span>
              </template>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <span
                class="font-bold tabular-nums mr-1"
                :class="{
                'text-red-500': tx.type === 'expense',
                'text-green-600': tx.type === 'income',
                'text-blue-500': tx.type === 'transfer'
              }"
            >
              {{ tx.type === 'expense' ? '−' : tx.type === 'income' ? '+' : '' }}{{ tx.amount }}
            </span>

            <UButton
                icon="i-heroicons-pencil-square"
                size="xs"
                variant="ghost"
                color="neutral"
                title="Редактировать"
                @click="editingTransaction = tx"
            />
            <UButton
                icon="i-heroicons-trash"
                size="xs"
                variant="ghost"
                color="error"
                title="Удалить"
                @click="handleDelete(tx)"
            />
          </div>
        </div>
      </div>
    </UCard>

    <TransactionsCreateModal
        v-model:open="isCreateOpen"
        :on-submit="createTransaction"
    />

    <TransactionsEditModal
        v-model:open="isEditOpen"
        :transaction="editingTransaction"
        :on-submit="updateTransaction"
    />
  </UContainer>
</template>
