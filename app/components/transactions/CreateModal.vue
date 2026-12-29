<script setup lang="ts">
import type { CreateTransactionRequest, TransactionType } from '~/composables/useTransactions'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  onSubmit: (payload: Omit<CreateTransactionRequest, 'idempotency_key'>) => Promise<void>
}>()

const api = useApi()
const toast = useToast()

const submitting = ref(false)
const fieldErrors = ref<Record<string, string[]>>({})

// Быстрое создание категории прямо из модалки
const isAddingCategory = ref(false)
const newCategoryName = ref('')
const creatingCategory = ref(false)

const { data: refsData, execute: loadRefs } = useAsyncData(
    'tx-form-refs',
    async () => {
      const [acc, exp, inc] = await Promise.all([
        api.GET('/v1/accounts'),
        api.GET('/v1/expense-categories'),
        api.GET('/v1/income-categories')
      ])
      return {
        accounts: acc.data?.data || [],
        expenseCategories: exp.data?.data || [],
        incomeCategories: inc.data?.data || []
      }
    },
    { immediate: false }
)

const accounts = computed(() => refsData.value?.accounts || [])
const expenseCategoryItems = computed(() =>
    (refsData.value?.expenseCategories || []).map(c => ({ label: c.name, value: c.id }))
)
const incomeCategoryItems = computed(() =>
    (refsData.value?.incomeCategories || []).map(c => ({ label: c.name, value: c.id }))
)
const accountItems = computed(() =>
    accounts.value.map(a => ({ label: `${a.name} (${a.balance})`, value: a.id }))
)

const form = reactive({
  type: 'expense' as TransactionType,
  title: '',
  description: '',
  amount: undefined as number | undefined,
  account_id: undefined as number | undefined,
  transfer_to_account_id: undefined as number | undefined,
  expense_category_id: undefined as number | undefined,
  income_category_id: undefined as number | undefined,
  transaction_date: ''
})

watch(open, async (isOpen) => {
  if (!isOpen) return
  if (!refsData.value) await loadRefs()

  fieldErrors.value = {}
  isAddingCategory.value = false
  newCategoryName.value = ''
  form.title = ''
  form.description = ''
  form.amount = undefined
  form.account_id = accounts.value[0]?.id
  form.transfer_to_account_id = accounts.value[1]?.id
  form.expense_category_id = expenseCategoryItems.value[0]?.value
  form.income_category_id = incomeCategoryItems.value[0]?.value
  form.transaction_date = new Date().toISOString().slice(0, 16)
})

const selectedAccount = computed(() =>
    accounts.value.find(a => a.id === form.account_id)
)

async function createQuickCategory() {
  if (!newCategoryName.value.trim()) return
  creatingCategory.value = true

  try {
    if (form.type === 'expense') {
      const { data, error } = await api.POST('/v1/expense-categories', {
        body: { name: newCategoryName.value.trim() }
      })
      if (error) throw error
      await loadRefs()
      form.expense_category_id = data?.data?.id
    } else if (form.type === 'income') {
      const { data, error } = await api.POST('/v1/income-categories', {
        body: { name: newCategoryName.value.trim() }
      })
      if (error) throw error
      await loadRefs()
      form.income_category_id = data?.data?.id
    }

    newCategoryName.value = ''
    isAddingCategory.value = false
    toast.add({ title: 'Категория создана', color: 'success' })
  } catch (e: any) {
    toast.add({ title: e?.message || 'Ошибка создания категории', color: 'error' })
  } finally {
    creatingCategory.value = false
  }
}

async function handleSubmit() {
  if (!form.account_id || !form.amount) return
  submitting.value = true
  fieldErrors.value = {}

  try {
    await props.onSubmit({
      title: form.title,
      description: form.description || null,
      amount: Number(form.amount),
      currency: selectedAccount.value?.currency || 'RUB',
      type: form.type,
      account_id: form.account_id,
      transfer_to_account_id: form.type === 'transfer' ? (form.transfer_to_account_id || null) : null,
      expense_category_id: form.type === 'expense' ? (form.expense_category_id || null) : null,
      income_category_id: form.type === 'income' ? (form.income_category_id || null) : null,
      transaction_date: form.transaction_date ? new Date(form.transaction_date).toISOString() : null
    })
    open.value = false
  } catch (e: any) {
    if (e?.errors) fieldErrors.value = e.errors
    toast.add({ title: e?.message || 'Ошибка при сохранении', color: 'error' })
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UModal v-model:open="open" title="Новая операция">
    <template #body>
      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div class="grid grid-cols-3 gap-2">
          <UButton
              type="button"
              :variant="form.type === 'expense' ? 'solid' : 'outline'"
              :color="form.type === 'expense' ? 'error' : 'neutral'"
              block
              @click="form.type = 'expense'"
          >
            Расход
          </UButton>
          <UButton
              type="button"
              :variant="form.type === 'income' ? 'solid' : 'outline'"
              :color="form.type === 'income' ? 'success' : 'neutral'"
              block
              @click="form.type = 'income'"
          >
            Доход
          </UButton>
          <UButton
              type="button"
              :variant="form.type === 'transfer' ? 'solid' : 'outline'"
              :color="form.type === 'transfer' ? 'info' : 'neutral'"
              block
              @click="form.type = 'transfer'"
          >
            Перевод
          </UButton>
        </div>

        <UFormField label="Название" name="title" :error="fieldErrors.title?.[0]" required>
          <UInput v-model="form.title" placeholder="Например: Продукты в Пятёрочке" class="w-full" required />
        </UFormField>

        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Сумма" name="amount" :error="fieldErrors.amount?.[0]" required>
            <UInput v-model.number="form.amount" type="number" step="0.01" min="0.01" placeholder="0.00" class="w-full" required />
          </UFormField>

          <UFormField label="Дата и время" name="transaction_date" :error="fieldErrors.transaction_date?.[0]">
            <UInput v-model="form.transaction_date" type="datetime-local" class="w-full" />
          </UFormField>
        </div>

        <UFormField :label="form.type === 'transfer' ? 'Со счёта' : 'Счёт'" name="account_id" :error="fieldErrors.account_id?.[0]" required>
          <USelect v-model="form.account_id" :items="accountItems" class="w-full" />
        </UFormField>

        <UFormField v-if="form.type === 'transfer'" label="На счёт" name="transfer_to_account_id" :error="fieldErrors.transfer_to_account_id?.[0]" required>
          <USelect v-model="form.transfer_to_account_id" :items="accountItems" class="w-full" />
        </UFormField>

        <!-- Категория расхода -->
        <UFormField
            v-if="form.type === 'expense'"
            label="Категория расхода"
            name="expense_category_id"
            :error="fieldErrors.expense_category_id?.[0]"
            required
        >
          <div class="flex gap-2">
            <USelect
                v-model="form.expense_category_id"
                :items="expenseCategoryItems"
                placeholder="Выберите категорию"
                class="flex-1"
            />
            <UButton
                type="button"
                icon="i-heroicons-plus"
                variant="soft"
                title="Создать категорию"
                @click="isAddingCategory = !isAddingCategory"
            />
          </div>
        </UFormField>

        <!-- Категория дохода -->
        <UFormField
            v-if="form.type === 'income'"
            label="Категория дохода"
            name="income_category_id"
            :error="fieldErrors.income_category_id?.[0]"
            required
        >
          <div class="flex gap-2">
            <USelect
                v-model="form.income_category_id"
                :items="incomeCategoryItems"
                placeholder="Выберите категорию"
                class="flex-1"
            />
            <UButton
                type="button"
                icon="i-heroicons-plus"
                variant="soft"
                title="Создать категорию"
                @click="isAddingCategory = !isAddingCategory"
            />
          </div>
        </UFormField>

        <!-- Мини-форма быстрого добавления категории -->
        <div v-if="isAddingCategory && form.type !== 'transfer'" class="flex gap-2 p-2 rounded-lg bg-gray-50 dark:bg-gray-900">
          <UInput
              v-model="newCategoryName"
              placeholder="Название новой категории"
              size="sm"
              class="flex-1"
              @keydown.enter.prevent="createQuickCategory"
          />
          <UButton type="button" size="sm" :loading="creatingCategory" @click="createQuickCategory">
            Добавить
          </UButton>
        </div>

        <UFormField label="Комментарий" name="description" :error="fieldErrors.description?.[0]">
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
