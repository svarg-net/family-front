<script setup lang="ts">
const auth = useAuthStore()
</script>

<template>
  <div class="min-h-screen flex flex-col justify-between bg-gray-50 dark:bg-gray-950">
    <header class="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      <UContainer class="h-16 flex items-center justify-between">
        <span class="font-bold text-lg">FamilyFinance</span>
        <div class="flex gap-2">
          <UButton v-if="auth.isAuthenticated" to="/app" color="primary">
            Перейти в кабинет
          </UButton>
          <template v-else>
            <UButton to="/login" variant="ghost" color="neutral">
              Войти
            </UButton>
            <UButton to="/register" color="primary">
              Регистрация
            </UButton>
          </template>
        </div>
      </UContainer>
    </header>

    <main>
      <UContainer class="py-20 text-center space-y-6 max-w-2xl">
        <h1 class="text-4xl font-extrabold tracking-tight">
          Семейный бюджет, покупки и задачи в одном месте
        </h1>
        <p class="text-gray-600 dark:text-gray-400 text-lg">
          Контролируйте общие и личные счета, планируйте лимиты по категориям и ведите совместные списки покупок всей семьей.
        </p>
        <div class="pt-4">
          <UButton :to="auth.isAuthenticated ? '/app' : '/login'" size="xl">
            Начать работу
          </UButton>
        </div>
      </UContainer>
    </main>

    <footer class="py-6 text-center text-sm text-gray-500 border-t border-gray-200 dark:border-gray-800">
      FamilyFinance © {{ new Date().getFullYear() }}
    </footer>
  </div>
</template>
