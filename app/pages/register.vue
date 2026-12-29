<script setup lang="ts">
const config = useRuntimeConfig()
const auth = useAuthStore()

const form = reactive({
  name: '',
  email: '',
  password: '',
  password_confirmation: ''
})

const loading = ref(false)
const errorMessage = ref('')
const fieldErrors = ref<Record<string, string[]>>({})

function loginWithProvider(provider: string) {
  window.location.href = `${config.public.apiBase}/v1/auth/${provider}/redirect`
}

async function onSubmit() {
  loading.value = true
  errorMessage.value = ''
  fieldErrors.value = {}

  try {
    await auth.register(form)
    navigateTo('/app')
  } catch (e: any) {
    errorMessage.value = e?.message || 'Не удалось завершить регистрацию'
    if (e?.errors) {
      fieldErrors.value = e.errors
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
    <UCard class="w-full max-w-md">
      <template #header>
        <div class="space-y-1">
          <h1 class="text-xl font-bold">Создание аккаунта</h1>
          <p class="text-sm text-gray-500">Управляйте бюджетом и покупками всей семьей</p>
        </div>
      </template>

      <form class="space-y-4" @submit.prevent="onSubmit">
        <UFormField label="Имя" name="name" :error="fieldErrors.name?.[0]">
          <UInput v-model="form.name" placeholder="Иван" required class="w-full" />
        </UFormField>

        <UFormField label="Email" name="email" :error="fieldErrors.email?.[0]">
          <UInput v-model="form.email" type="email" placeholder="ivan@example.com" required class="w-full" />
        </UFormField>

        <UFormField label="Пароль (минимум 8 символов)" name="password" :error="fieldErrors.password?.[0]">
          <UInput v-model="form.password" type="password" required class="w-full" />
        </UFormField>

        <UFormField label="Подтверждение пароля" name="password_confirmation">
          <UInput v-model="form.password_confirmation" type="password" required class="w-full" />
        </UFormField>

        <UAlert v-if="errorMessage && !Object.keys(fieldErrors).length" color="error" :title="errorMessage" />

        <UButton type="submit" block :loading="loading">
          Зарегистрироваться
        </UButton>
      </form>

      <!-- OAuth-провайдеры -->
      <div class="mt-6">
        <div class="relative flex py-2 items-center">
          <div class="flex-grow border-t border-gray-200 dark:border-gray-800" />
          <span class="flex-shrink mx-3 text-xs text-gray-400 uppercase">или через</span>
          <div class="flex-grow border-t border-gray-200 dark:border-gray-800" />
        </div>

        <div class="grid grid-cols-2 gap-3 mt-3">
          <UButton variant="outline" color="neutral" block @click="loginWithProvider('google')">
            Google
          </UButton>
          <UButton variant="outline" color="neutral" block @click="loginWithProvider('yandex')">
            Яндекс
          </UButton>
        </div>
      </div>

      <template #footer>
        <p class="text-center text-sm text-gray-500">
          Уже есть аккаунт?
          <NuxtLink to="/login" class="text-primary-600 font-medium hover:underline">
            Войти
          </NuxtLink>
        </p>
      </template>
    </UCard>
  </div>
</template>
