<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
  layout: 'app'
})

const isCreateOpen = ref(false)

const {
  transactions,
  meta,
  pending,
  selectedType,
  page,
  setType,
  createTransaction,
  deleteTransaction
} = useTransactions()
</script>

<template>
  <UContainer class="py-8 space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold">Транзакции</h1>
        <p class="text-sm text-gray-500">История доходов, расходов и переводов между счетами</p>
      </div>
      <UButton icon="i-heroicons-plus" size="md" @click="isCreateOpen = true">
        Новая операция
      </UButton>
    </div>

    <TransactionsFilters :model-value="selectedType" @update:model-value="setType" />

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <div v-if="pending" class="p-8 text-center text-gray-500">
        Загрузка операций...
      </div>

      <div v-else-if="!transactions.length" class="p-10 text-center space-y-3">
        <p class="text-gray-500">Операций пока нет</p>
        <UButton variant="soft" @click="isCreateOpen = true">Добавить первую операцию</UButton>
      </div>

      <div v-else class="divide-y divide-gray-200 dark:divide-gray-800">
        <TransactionsRow
            v-for="tx in transactions"
            :key="tx.id"
            :transaction="tx"
            @delete="deleteTransaction"
        />
      </div>
    </UCard>

    <div v-if="meta && meta.last_page > 1" class="flex justify-center pt-2">
      <UPagination
          v-model:page="page"
          :total="meta.total"
          :items-per-page="meta.per_page"
      />
    </div>

    <TransactionsCreateModal
        v-model:open="isCreateOpen"
        :on-submit="createTransaction"
    />
  </UContainer>
</template>
