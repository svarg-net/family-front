<script setup lang="ts">
import type { AccountResource } from '~/composables/useAccounts'

definePageMeta({
  middleware: 'auth',
  layout: 'app'
})

const isCreateOpen = ref(false)
const editingAccount = ref<AccountResource | null>(null)
const isEditOpen = computed({
  get: () => !!editingAccount.value,
  set: (val: boolean) => {
    if (!val) editingAccount.value = null
  }
})

const selectedFilter = ref<'all' | 'private' | number>('all')

const { accounts, pending, createAccount, updateAccount, deleteAccount } = useAccounts()
const { families } = useFamilies()

const filteredAccounts = computed(() => {
  if (selectedFilter.value === 'all') return accounts.value
  if (selectedFilter.value === 'private') {
    return accounts.value.filter(a => a.visibility === 'private')
  }
  return accounts.value.filter(a => a.visibility === 'family' && a.family?.id === selectedFilter.value)
})

const typeLabels: Record<string, string> = {
  bank: 'Банковская карта',
  cash: 'Наличные',
  savings: 'Накопительный',
  credit: 'Кредитный',
  investment: 'Инвестиции'
}

async function handleDelete(acc: AccountResource) {
  if (!window.confirm(`Удалить счёт «${acc.name}»?`)) return
  await deleteAccount(acc.id)
}
</script>

<template>
  <UContainer class="py-8 space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold">Счета</h1>
        <p class="text-sm text-gray-500">Управление личными и семейными счетами</p>
      </div>
      <UButton icon="i-heroicons-plus" @click="isCreateOpen = true">
        Новый счёт
      </UButton>
    </div>

    <!-- Фильтр -->
    <div class="flex flex-wrap gap-2">
      <UButton
          size="sm"
          :variant="selectedFilter === 'all' ? 'solid' : 'soft'"
          :color="selectedFilter === 'all' ? 'primary' : 'neutral'"
          @click="selectedFilter = 'all'"
      >
        Все ({{ accounts.length }})
      </UButton>

      <UButton
          size="sm"
          :variant="selectedFilter === 'private' ? 'solid' : 'soft'"
          :color="selectedFilter === 'private' ? 'primary' : 'neutral'"
          @click="selectedFilter = 'private'"
      >
        Личные
      </UButton>

      <UButton
          v-for="family in families"
          :key="family.id"
          size="sm"
          :variant="selectedFilter === family.id ? 'solid' : 'soft'"
          :color="selectedFilter === family.id ? 'primary' : 'neutral'"
          @click="selectedFilter = family.id"
      >
        {{ family.name }}
      </UButton>
    </div>

    <div v-if="pending" class="py-10 text-center text-gray-500">
      Загрузка счетов...
    </div>

    <UCard v-else-if="!filteredAccounts.length" class="py-10 text-center space-y-3">
      <p class="text-gray-500">В этой категории пока нет счетов</p>
      <UButton variant="soft" @click="isCreateOpen = true">
        Создать счёт
      </UButton>
    </UCard>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <UCard v-for="acc in filteredAccounts" :key="acc.id">
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="font-semibold text-base">{{ acc.name }}</h3>
              <p class="text-xs text-gray-500">{{ typeLabels[acc.type] || acc.type }}</p>
            </div>
            <div class="flex items-center gap-1">
              <UButton
                  icon="i-heroicons-pencil-square"
                  size="xs"
                  variant="ghost"
                  color="neutral"
                  title="Редактировать счёт"
                  @click="editingAccount = acc"
              />
              <UButton
                  icon="i-heroicons-trash"
                  size="xs"
                  variant="ghost"
                  color="error"
                  title="Удалить счёт"
                  @click="handleDelete(acc)"
              />
            </div>
          </div>

          <div class="text-2xl font-bold tabular-nums">
            {{ acc.balance }}
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800 text-xs">
            <UBadge size="xs" :color="acc.visibility === 'family' ? 'primary' : 'neutral'" variant="subtle">
              {{ acc.visibility === 'family' ? 'Семейный' : 'Личный' }}
            </UBadge>
            <span v-if="acc.family" class="text-gray-500 truncate max-w-[160px]">
              {{ acc.family.name }}
            </span>
          </div>
        </div>
      </UCard>
    </div>

    <AccountsCreateModal
        v-model:open="isCreateOpen"
        :on-submit="createAccount"
    />

    <AccountsEditModal
        v-model:open="isEditOpen"
        :account="editingAccount"
        :on-submit="updateAccount"
    />
  </UContainer>
</template>
