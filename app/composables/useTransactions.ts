import type { components } from '~/types/api'

export type TransactionResource = components['schemas']['TransactionResource']
export type TransactionType = components['schemas']['TransactionType']
export type CreateTransactionRequest = components['schemas']['CreateTransactionRequest']
export type UpdateTransactionRequest = components['schemas']['UpdateTransactionRequest']

export const useTransactions = () => {
    const api = useApi()
    const toast = useToast()

    const selectedType = ref<'all' | TransactionType>('all')

    const { data: txRes, pending, refresh } = useAsyncData(
        () => `transactions-list-${selectedType.value}`,
        async () => {
            const { data, error } = await api.GET('/v1/transactions', {
                params: {
                    query: selectedType.value === 'all' ? {} : { type: selectedType.value }
                }
            })
            if (error) throw error
            return data
        },
        { watch: [selectedType] }
    )

    const transactions = computed<TransactionResource[]>(() => txRes.value?.data || [])
    const meta = computed(() => txRes.value?.meta)

    async function syncBalances() {
        await Promise.all([
            refresh(),
            refreshNuxtData('accounts-list'),
            refreshNuxtData('budgets-status')
        ])
    }

    async function createTransaction(payload: Omit<CreateTransactionRequest, 'idempotency_key'>) {
        const idempotencyKey = crypto.randomUUID()

        const { error } = await api.POST('/v1/transactions', {
            body: {
                ...payload,
                idempotency_key: idempotencyKey
            }
        })

        if (error) throw error

        toast.add({ title: 'Операция добавлена', color: 'success' })
        await syncBalances()
    }

    async function updateTransaction(id: number, payload: UpdateTransactionRequest) {
        const { error } = await api.PUT('/v1/transactions/{id}', {
            params: { path: { id } },
            body: payload
        })

        if (error) throw error

        toast.add({ title: 'Операция обновлена', color: 'success' })
        await syncBalances()
    }

    async function deleteTransaction(id: number) {
        const { error } = await api.DELETE('/v1/transactions/{id}', {
            params: { path: { id } }
        })

        if (error) {
            toast.add({ title: (error as any)?.message || 'Не удалось удалить операцию', color: 'error' })
            return
        }

        toast.add({ title: 'Операция удалена', color: 'neutral' })
        await syncBalances()
    }

    return {
        selectedType,
        transactions,
        meta,
        pending,
        refresh,
        createTransaction,
        updateTransaction,
        deleteTransaction
    }
}
