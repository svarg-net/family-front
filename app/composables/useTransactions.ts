import type { components } from '~/types/api'

export type TransactionType = components['schemas']['TransactionType']
export type TransactionResource = components['schemas']['TransactionResource']
export type CreateTransactionRequest = components['schemas']['CreateTransactionRequest']

export const useTransactions = () => {
    const api = useApi()
    const toast = useToast()

    const selectedType = ref<TransactionType | 'all'>('all')
    const page = ref(1)

    const { data: txRes, pending, refresh } = useAsyncData(
        'transactions-list',
        async () => {
            const query: Record<string, any> = { page: page.value }
            if (selectedType.value !== 'all') {
                query.type = selectedType.value
            }

            const { data, error } = await api.GET('/v1/transactions', {
                params: { query }
            })

            if (error) throw error
            return data
        },
        { watch: [selectedType, page] }
    )

    const transactions = computed(() => txRes.value?.data || [])
    const meta = computed(() => txRes.value?.meta)

    function setType(type: TransactionType | 'all') {
        selectedType.value = type
        page.value = 1
    }

    async function createTransaction(payload: Omit<CreateTransactionRequest, 'idempotency_key'>) {
        const { error } = await api.POST('/v1/transactions', {
            body: {
                ...payload,
                idempotency_key: crypto.randomUUID()
            }
        })

        if (error) {
            throw error
        }

        toast.add({ title: 'Операция добавлена', color: 'success' })
        await refresh()
    }

    async function deleteTransaction(id: number) {
        const { error } = await api.DELETE('/v1/transactions/{id}', {
            params: { path: { id } }
        })

        if (error) {
            toast.add({ title: error.message || 'Не удалось удалить операцию', color: 'error' })
            return
        }

        toast.add({ title: 'Транзакция удалена', color: 'neutral' })
        await refresh()
    }

    return {
        transactions,
        meta,
        pending,
        selectedType,
        page,
        setType,
        createTransaction,
        deleteTransaction
    }
}
