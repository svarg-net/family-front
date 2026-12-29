<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
  layout: 'app'
})

const api = useApi()
const auth = useAuthStore()
const isCreateAccountOpen = ref(false)

const { accounts, createAccount } = useAccounts()
const { data: budgetsRes } = await useAsyncData('budgets-status', async () => {
  const { data } = await api.GET('/v1/budgets/status')
  return data?.data || []
})

const budgets = computed(() => budgetsRes.value || [])
</script>

<template>
  <UContainer class="py-8 space-y-8">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold">Привет, {{ auth.user?.name }}!</h1>
        <p class="text-gray-500 text-sm">Обзор семейных финансов</p>
      </div>
      <UButton icon="i-heroicons-plus" @click="isCreateAccountOpen = true">
        Новый счёт
      </UButton>
    </div>

    <!-- Счета -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold">Мои и семейные счета</h2>

      <UCard v-if="!accounts.length" class="text-center py-6 space-y-3">
        <p class="text-gray-500">У вас пока нет ни одного счёта</p>
        <UButton variant="soft" @click="isCreateAccountOpen = true">
          Создать первый счёт
        </UButton>
      </UCard>

      <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <UCard v-for="acc in accounts" :key="acc.id">
          <div class="flex justify-between items-start gap-2">
            <div class="min-w-0">
              <p class="font-medium truncate">{{ acc.name }}</p>
              <div class="flex items-center gap-2 mt-1 flex-wrap">
                <UBadge
                    size="xs"
                    :color="acc.visibility === 'family' ? 'primary' : 'neutral'"
                    variant="subtle"
                >
                  {{ acc.visibility === 'family' ? 'Семейный' : 'Личный' }}
                </UBadge>
                <span v-if="acc.family" class="text-xs text-gray-500 truncate">
                  {{ acc.family.name }}
                </span>
              </div>
            </div>
            <p class="text-lg font-bold tabular-nums shrink-0">{{ acc.balance }}</p>
          </div>
        </UCard>
      </div>
    </section>

    <!-- Бюджеты -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold">Бюджет на месяц</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UCard v-for="item in budgets" :key="item.category_id">
          <div class="space-y-2">
            <div class="flex justify-between text-sm">
              <span class="font-medium">{{ item.name }}</span>
              <span>{{ item.spent }} / {{ item.budget }}</span>
            </div>
            <UProgress
                :model-value="Math.min(item.percentage, 100)"
                :color="item.is_over_budget ? 'error' : 'primary'"
            />
          </div>
        </UCard>
      </div>
    </section>

    <AccountsCreateModal
        v-model:open="isCreateAccountOpen"
        :on-submit="createAccount"
    />
  </UContainer>
</template>
