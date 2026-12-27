<script setup lang="ts">
const auth = useAuthStore()
const form = reactive({ email: '', password: '' })
const loading = ref(false)
const errorMessage = ref('')

async function onSubmit() {
  loading.value = true
  errorMessage.value = ''
  try {
    await auth.login(form)
    navigateTo('/app')
  } catch (e: any) {
    errorMessage.value = e?.message || 'Ошибка входа. Проверьте email и пароль.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
    <UCard class="w-full max-w-md">
      <template #header>
        <h1 class="text-xl font-bold">Вход в семейный бюджет</h1>
      </template>

      <form class="space-y-4" @submit.prevent="onSubmit">
        <UFormField label="Email" name="email">
          <UInput v-model="form.email" type="email" required class="w-full" />
        </UFormField>

        <UFormField label="Пароль" name="password">
          <UInput v-model="form.password" type="password" required class="w-full" />
        </UFormField>

        <UAlert v-if="errorMessage" color="error" :title="errorMessage" />

        <UButton type="submit" block :loading="loading">
          Войти
        </UButton>
      </form>
    </UCard>
  </div>
</template>
