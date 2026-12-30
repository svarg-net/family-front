<script setup lang="ts">
import type { CreateShoppingListRequest } from '~/composables/useShoppingLists'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  onSubmit: (payload: CreateShoppingListRequest) => Promise<any>
}>()

const toast = useToast()
const submitting = ref(false)
const fieldErrors = ref<Record<string, string[]>>({})

const { families, refresh: refreshFamilies } = useFamilies()
const familyItems = computed(() =>
    families.value.map(f => ({ label: f.name, value: f.id }))
)

const form = reactive({
  name: '',
  description: '',
  visibility: 'family' as CreateShoppingListRequest['visibility'],
  family_id: undefined as number | undefined
})

watch(open, async (isOpen) => {
  if (!isOpen) return
  if (!families.value.length) await refreshFamilies()

  fieldErrors.value = {}
  form.name = ''
  form.description = ''
  form.visibility = families.value.length ? 'family' : 'private'
  form.family_id = families.value[0]?.id
})

watch(() => form.visibility, (val) => {
  if (val === 'family' && !form.family_id && families.value.length) {
    form.family_id = families.value[0]?.id
  }
})

async function handleSubmit() {
  if (form.visibility === 'family' && !form.family_id) {
    toast.add({ title: 'Выберите семью для общего списка', color: 'error' })
    return
  }

  submitting.value = true
  fieldErrors.value = {}

  try {
    await props.onSubmit({
      name: form.name,
      description: form.description || null,
      visibility: form.visibility,
      family_id: form.visibility === 'family' ? (form.family_id || null) : null
    })
    open.value = false
  } catch (e: any) {
    if (e?.errors) fieldErrors.value = e.errors
    toast.add({ title: e?.message || 'Ошибка при создании списка', color: 'error' })
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UModal v-model:open="open" title="Новый список покупок">
    <template #body>
      <form class="space-y-4" @submit.prevent="handleSubmit">
        <UFormField label="Название списка" name="name" :error="fieldErrors.name?.[0]" required>
          <UInput v-model="form.name" placeholder="Например: Продукты на выходные" class="w-full" required />
        </UFormField>

        <UFormField label="Доступ" name="visibility" :error="fieldErrors.visibility?.[0]" required>
          <USelect
              v-model="form.visibility"
              :items="[
              { label: 'Семейный', value: 'family' },
              { label: 'Личный', value: 'private' }
            ]"
              class="w-full"
          />
        </UFormField>

        <template v-if="form.visibility === 'family'">
          <UFormField v-if="families.length" label="Семья" name="family_id" :error="fieldErrors.family_id?.[0]" required>
            <USelect v-model="form.family_id" :items="familyItems" class="w-full" />
          </UFormField>

          <UAlert
              v-else
              color="warning"
              title="У вас пока нет семьи"
              description="Создайте семью в разделе «Семья», чтобы вести общие списки."
          />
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
            Создать
          </UButton>
        </div>
      </form>
    </template>
  </UModal>
</template>
