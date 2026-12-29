<script setup lang="ts">
import type { CreateAccountRequest } from '~/composables/useAccounts'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  onSubmit: (payload: CreateAccountRequest) => Promise<void>
}>()

const toast = useToast()
const submitting = ref(false)
const fieldErrors = ref<Record<string, string[]>>({})

const { families, refresh: refreshFamilies } = useFamilies()

const familyItems = computed(() =>
    families.value.map(f => ({ label: f.name, value: f.id }))
)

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
  type: 'bank' as CreateAccountRequest['type'],
  currency: 'RUB',
  balance: 0,
  visibility: 'private' as CreateAccountRequest['visibility'],
  family_id: undefined as number | undefined,
  description: ''
})

watch(open, async (isOpen) => {
  if (!isOpen) return
  if (!families.value.length) {
    await refreshFamilies()
  }

  fieldErrors.value = {}
  form.name = ''
  form.type = 'bank'
  form.currency = 'RUB'
  form.balance = 0
  form.visibility = 'private'
  form.family_id = families.value[0]?.id
  form.description = ''
})

watch(() => form.visibility, (val) => {
  if (val === 'family' && !form.family_id && families.value.length) {
    form.family_id = families.value[0]?.id
  }
})

async function handleSubmit() {
  if (form.visibility === 'family' && !form.family_id) {
    toast.add({ title: 'Выберите семью для общего счёта', color: 'error' })
    return
  }

  submitting.value = true
  fieldErrors.value = {}

  try {
    await props.onSubmit({
      name: form.name,
      type: form.type,
      currency: form.currency,
      balance: Number(form.balance) || 0,
      visibility: form.visibility,
      family_id: form.visibility === 'family' ? (form.family_id || null) : null,
      description: form.description || null
    })
    open.value = false
  } catch (e: any) {
    if (e?.errors) fieldErrors.value = e.errors
    toast.add({ title: e?.message || 'Ошибка при создании счёта', color: 'error' })
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UModal v-model:open="open" title="Новый счёт">
    <template #body>
      <form class="space-y-4" @submit.prevent="handleSubmit">
        <UFormField label="Название счёта" name="name" :error="fieldErrors.name?.[0]" required>
          <UInput v-model="form.name" placeholder="Например: Общий бюджет или Карта" class="w-full" required />
        </UFormField>

        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Тип счёта" name="type" :error="fieldErrors.type?.[0]" required>
            <USelect v-model="form.type" :items="accountTypes" class="w-full" />
          </UFormField>

          <UFormField label="Валюта" name="currency" :error="fieldErrors.currency?.[0]" required>
            <USelect v-model="form.currency" :items="currencies" class="w-full" />
          </UFormField>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Начальный баланс" name="balance" :error="fieldErrors.balance?.[0]">
            <UInput v-model.number="form.balance" type="number" step="0.01" class="w-full" />
          </UFormField>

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
        </div>

        <!-- Выбор семьи при семейном доступе -->
        <template v-if="form.visibility === 'family'">
          <UFormField v-if="families.length" label="Семья" name="family_id" :error="fieldErrors.family_id?.[0]" required>
            <USelect v-model="form.family_id" :items="familyItems" class="w-full" />
          </UFormField>

          <UAlert
              v-else
              color="warning"
              title="У вас пока нет семьи"
              description="Чтобы создать семейный счёт, сначала создайте семью или присоединитесь по коду в разделе «Семья»."
          >
            <template #actions>
              <UButton to="/app/family" size="xs" variant="solid" @click="open = false">
                Перейти в раздел «Семья»
              </UButton>
            </template>
          </UAlert>
        </template>

        <UFormField label="Описание" name="description" :error="fieldErrors.description?.[0]">
          <UInput v-model="form.description" placeholder="Необязательно" class="w-full" />
        </UFormField>

        <div class="flex justify-end gap-2 pt-2">
          <UButton type="button" variant="ghost" color="neutral" @click="open = false">
            Отмена
          </UButton>
          <UButton
              type="submit"
              :loading="submitting"
              :disabled="form.visibility === 'family' && !families.length"
          >
            Создать счёт
          </UButton>
        </div>
      </form>
    </template>
  </UModal>
</template>
