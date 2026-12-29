import type { components } from '~/types/api'

export type AccountResource = components['schemas']['AccountResource']
export type CreateAccountRequest = components['schemas']['CreateAccountRequest']

export const useAccounts = () => {
    const api = useApi()
    const toast = useToast()

    const { data: accountsRes, pending, refresh } = useAsyncData(
        'accounts-list',
        async () => {
            const { data, error } = await api.GET('/v1/accounts')
            if (error) throw error
            return data?.data || []
        }
    )

    const accounts = computed(() => accountsRes.value || [])

    async function createAccount(payload: CreateAccountRequest) {
        const { error } = await api.POST('/v1/accounts', {
            body: payload
        })

        if (error) throw error

        toast.add({ title: 'Счёт успешно создан', color: 'success' })
        await refresh()
    }

    async function deleteAccount(id: number) {
        const { error } = await api.DELETE('/v1/accounts/{id}', {
            params: { path: { id } }
        })

        if (error) {
            toast.add({ title: error.message || 'Не удалось удалить счёт', color: 'error' })
            return
        }

        toast.add({ title: 'Счёт удалён', color: 'neutral' })
        await refresh()
    }

    return {
        accounts,
        pending,
        refresh,
        createAccount,
        deleteAccount
    }
}
