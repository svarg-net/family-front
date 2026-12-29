<script setup lang="ts">
const auth = useAuthStore()
const isMobileMenuOpen = ref(false)

const navigation = [
  { label: 'Обзор', to: '/app', icon: 'i-heroicons-home' },
  { label: 'Счета', to: '/app/accounts', icon: 'i-heroicons-credit-card' },
  { label: 'Транзакции', to: '/app/transactions', icon: 'i-heroicons-arrows-right-left' },
  { label: 'Списки покупок', to: '/app/shopping-lists', icon: 'i-heroicons-shopping-cart' },
  { label: 'Задачи', to: '/app/tasks', icon: 'i-heroicons-check-circle' },
  { label: 'Семья', to: '/app/family', icon: 'i-heroicons-user-group' }
]
</script>

<template>
  <div class="min-h-screen flex bg-gray-50 dark:bg-gray-950">
    <!-- Боковая панель (Десктоп) -->
    <aside class="hidden lg:flex lg:w-64 lg:flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      <div class="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-800">
        <NuxtLink to="/app" class="font-bold text-lg tracking-tight">
          FamilyFinance
        </NuxtLink>
      </div>

      <nav class="flex-1 p-4 space-y-1">
        <UButton
            v-for="item in navigation"
            :key="item.to"
            :to="item.to"
            :icon="item.icon"
            variant="ghost"
            color="neutral"
            block
            class="justify-start"
            active-class="bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400 font-medium"
        >
          {{ item.label }}
        </UButton>
      </nav>

      <div class="p-4 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <div class="truncate">
          <p class="text-sm font-medium truncate">{{ auth.user?.name }}</p>
          <p class="text-xs text-gray-500 truncate">{{ auth.user?.email }}</p>
        </div>
        <UButton
            icon="i-heroicons-arrow-right-on-rectangle"
            variant="ghost"
            color="neutral"
            title="Выйти"
            @click="auth.logout()"
        />
      </div>
    </aside>

    <!-- Основная часть -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Мобильная шапка -->
      <header class="lg:hidden h-16 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div class="flex items-center gap-3">
          <UButton
              icon="i-heroicons-bars-3"
              variant="ghost"
              color="neutral"
              @click="isMobileMenuOpen = true"
          />
          <span class="font-bold">FamilyFinance</span>
        </div>
        <UButton
            icon="i-heroicons-arrow-right-on-rectangle"
            variant="ghost"
            color="neutral"
            size="sm"
            @click="auth.logout()"
        />
      </header>

      <!-- Выдвижное меню для мобильных -->
      <USlideover v-model:open="isMobileMenuOpen" side="left" title="Меню">
        <template #body>
          <nav class="space-y-1">
            <UButton
                v-for="item in navigation"
                :key="item.to"
                :to="item.to"
                :icon="item.icon"
                variant="ghost"
                color="neutral"
                block
                class="justify-start"
                @click="isMobileMenuOpen = false"
            >
              {{ item.label }}
            </UButton>
          </nav>
        </template>
      </USlideover>

      <!-- Контент страницы -->
      <main class="flex-1">
        <slot />
      </main>
    </div>
  </div>
</template>
