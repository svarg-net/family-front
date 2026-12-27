<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const api = useApi()
const auth = useAuthStore()

// Загружаем счета и статус бюджетов параллельно
const [{ data: accountsRes }, { data: budgetsRes }] = await Promise.all([
  api.GET('/v1/accounts'),
  api.GET('/v1/budgets/status')
])

const accounts = computed(() => accountsRes?.data || [])
const budgets = computed(() => budgetsRes?.data || [])
</script>

<template>
  <UContainer class="py-8 space-y-8">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold">Привет, {{ auth.user?.name }}!</h1>
        <p class="text-gray-500 text-sm">Обзор семейных финансов</p>
      </div>
      <UButton variant="ghost" color="neutral" @click="auth.logout()">
        Выйти
      </UButton>
    </div>

    <!-- Счета -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold">Мои и семейные счета</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <UCard v-for="acc in accounts" :key="acc.id">
          <div class="flex justify-between items-start">
            <div>
              <p class="font-medium">{{ acc.name }}</p>
              <UBadge size="xs" variant="subtle" class="mt-1">
                {{ acc.visibility === 'family' ? 'Семейный' : 'Личный' }}
              </UBadge>
            </div>
            <p class="text-lg font-bold">{{ acc.balance }} {{ acc.currency }}</p>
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
  </UContainer>
</template>
