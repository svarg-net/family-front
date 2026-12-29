<script setup lang="ts">
import type { AccountResource, UpdateAccountRequest } from '~/composables/useAccounts'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  account: AccountResource | null
  onSubmit: (id: number, payload: UpdateAccountRequest) => Promise<void>
}>()

const toast = useToast()
const submitting = ref(false)
const fieldErrors = ref<Record<string, string[]>>({})

const accountTypes = [
  { label: 'Банковская карта', value: 'bank' },
  { label: 'Наличные', value: 'cash' },
  { label: 'Накопительный', value: 'savings' },
  { label: 'Кредитный', value: 'credit' },
  { label: 'Инвестиции', value: 'investment' }
]

const currencies = [
  { label: 'RUB (₽)', value: 'RUB' },
  { label: 'USD ($)', value: 'USD' },
  { label: 'EUR (€)', value: 'EUR' },
  { label: 'KZT (₸)', value: 'KZT' }
]

const form = reactive({
  name: '',
  type: 'bank' as NonNullable<UpdateAccountRequest['type']>,
  currency: 'RUB',
  visibility: 'private' as NonNullable<UpdateAccountRequest['visibility']>,
  description: ''
})

watch(
    () => [open.value, props.account] as const,
    ([isOpen, acc]) => {
      if (!isOpen || !acc) return
      fieldErrors.value = {}
      form.name = acc.name
      form.type = acc.type
      form.currency = acc.currency
      form.visibility = (acc.visibility === 'family' ? 'family' : 'private')
      form.description = acc.description || ''
    },
    { immediate: true }
)

async function handleSubmit() {
  if (!props.account) return
  submitting.value = true
  fieldErrors.value = {}

  try {
    await props.onSubmit(props.account.id, {
      name: form.name,
      type: form.type,
      currency: form.currency,
      visibility: form.visibility,
      description: form.description || null
    })
    open.value = false
  } catch (e: any) {
    if (e?.errors) fieldErrors.value = e.errors
    toast.add({ title: e?.message || 'Ошибка при обновлении счёта', color: 'error' })
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UModal v-model:open="open" title="Редактировать счёт">
    <template #body>
      <form class="space-y-4" @submit.prevent="handleSubmit">
        <UFormField label="Название счёта" name="name" :error="fieldErrors.name?.[0]" required>
          <UInput v-model="form.name" class="w-full" required />
        </UFormField>

        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Тип счёта" name="type" :error="fieldErrors.type?.[0]" required>
            <USelect v-model="form.type" :items="accountTypes" class="w-full" />
          </UFormField>

          <UFormField label="Валюта" name="currency" :error="fieldErrors.currency?.[0]" required>
            <USelect v-model="form.currency" :items="currencies" class="w-full" />
          </UFormField>
        </div>

        <UFormField label="Доступ" name="visibility" :error="fieldErrors.visibility?.[0]" required>
          <USelect
              v-model="form.visibility"
              :items="[
              { label: 'Личный', value: 'private' },
              { label: 'Семейный', value: 'family' }
            ]"
              class="w-full"
          />
        </UFormField>

        <UFormField label="Описание" name="description" :error="fieldErrors.description?.[0]">
          <UInput v-model="form.description" placeholder="Необязательно" class="w-full" />
        </UFormField>

        <div class="flex justify-end gap-2 pt-2">
          <UButton type="button" variant="ghost" color="neutral" @click="open = false">
            Отмена
          </UButton>
          <UButton type="submit" :loading="submitting">
            Сохранить
          </UButton>
        </div>
      </form>
    </template>
  </UModal>
</template>
