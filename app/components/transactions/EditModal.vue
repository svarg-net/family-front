<script setup lang="ts">
import type { TransactionResource, TransactionType, UpdateTransactionRequest } from '~/composables/useTransactions'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  transaction: TransactionResource | null
  onSubmit: (id: number, payload: UpdateTransactionRequest) => Promise<void>
}>()

const api = useApi()
const toast = useToast()

const submitting = ref(false)
const fieldErrors = ref<Record<string, string[]>>({})

const { data: refsData, execute: loadRefs } = useAsyncData(
    'tx-form-refs',
    async () => {
      const [acc, exp, inc] = await Promise.all([
        api.GET('/v1/accounts', {}),
        api.GET('/v1/expense-categories', {}),
        api.GET('/v1/income-categories', {})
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

function parseNumericAmount(raw: string): number | undefined {
  const cleaned = raw.replace(/\s+/g, '').replace(/[^\d.-]/g, '')
  const num = Number.parseFloat(cleaned)
  return Number.isNaN(num) ? undefined : Math.abs(num)
}

watch(
    () => [open.value, props.transaction] as const,
    async ([isOpen, tx]) => {
      if (!isOpen || !tx) return
      if (!refsData.value) await loadRefs()

      fieldErrors.value = {}
      form.type = tx.type
      form.title = tx.title
      form.description = tx.description || ''
      form.amount = parseNumericAmount(tx.amount)
      form.account_id = tx.account.id
      form.transfer_to_account_id = tx.transfer_to_account?.id
      form.expense_category_id = tx.expense_category?.id
      form.income_category_id = tx.income_category?.id
      form.transaction_date = tx.transaction_date
          ? new Date(tx.transaction_date).toISOString().slice(0, 16)
          : ''
    },
    { immediate: true }
)

const selectedAccount = computed(() =>
    accounts.value.find(a => a.id === form.account_id)
)

async function handleSubmit() {
  if (!props.transaction || !form.account_id || !form.amount) return
  submitting.value = true
  fieldErrors.value = {}

  try {
    await props.onSubmit(props.transaction.id, {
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
    toast.add({ title: e?.message || 'Ошибка при обновлении операции', color: 'error' })
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UModal v-model:open="open" title="Редактировать операцию">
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
          <UInput v-model="form.title" class="w-full" required />
        </UFormField>

        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Сумма" name="amount" :error="fieldErrors.amount?.[0]" required>
            <UInput v-model.number="form.amount" type="number" step="0.01" min="0.01" class="w-full" required />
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

        <UFormField
            v-if="form.type === 'expense'"
            label="Категория расхода"
            name="expense_category_id"
            :error="fieldErrors.expense_category_id?.[0]"
            required
        >
          <USelect v-model="form.expense_category_id" :items="expenseCategoryItems" class="w-full" />
        </UFormField>

        <UFormField
            v-if="form.type === 'income'"
            label="Категория дохода"
            name="income_category_id"
            :error="fieldErrors.income_category_id?.[0]"
            required
        >
          <USelect v-model="form.income_category_id" :items="incomeCategoryItems" class="w-full" />
        </UFormField>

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
