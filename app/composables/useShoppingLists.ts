import type { components } from '~/types/api'

export type ShoppingListResource = components['schemas']['ShoppingListResource']
export type ShoppingItemResource = components['schemas']['ShoppingItemResource']
export type CreateShoppingListRequest = components['schemas']['CreateShoppingListRequest']
export type AddShoppingItemRequest = components['schemas']['AddShoppingItemRequest']

export const useShoppingLists = () => {
    const api = useApi()
    const toast = useToast()

    const { data: listsRes, pending, refresh } = useAsyncData(
        'shopping-lists',
        async () => {
            const { data, error } = await api.GET('/v1/shopping-lists', {})
            if (error) throw error
            return data?.data || []
        }
    )

    const lists = computed<ShoppingListResource[]>(() => listsRes.value || [])

    async function fetchListDetails(id: number): Promise<ShoppingListResource | null> {
        const { data, error } = await api.GET('/v1/shopping-lists/{id}', {
            params: { path: { id } }
        })
        if (error) {
            toast.add({ title: (error as any)?.message || 'Не удалось загрузить список', color: 'error' })
            return null
        }
        return data?.data || null
    }

    async function createList(payload: CreateShoppingListRequest) {
        const { data, error } = await api.POST('/v1/shopping-lists', {
            body: payload
        })
        if (error) throw error

        toast.add({ title: 'Список покупок создан', color: 'success' })
        await refresh()
        return data?.data || null
    }

    async function deleteList(id: number) {
        const { error } = await api.DELETE('/v1/shopping-lists/{id}', {
            params: { path: { id } }
        })
        if (error) {
            toast.add({ title: (error as any)?.message || 'Не удалось удалить список', color: 'error' })
            return false
        }

        toast.add({ title: 'Список удалён', color: 'neutral' })
        await refresh()
        return true
    }

    async function addItem(listId: number, payload: AddShoppingItemRequest) {
        const { error } = await api.POST('/v1/shopping-lists/{id}/items', {
            params: { path: { id: listId } },
            body: payload
        })
        if (error) throw error

        await refresh()
    }

    async function toggleItem(listId: number, itemId: number) {
        const { data, error } = await api.PATCH('/v1/shopping-lists/{listId}/items/{itemId}/toggle', {
            params: { path: { listId, itemId } }
        })
        if (error) {
            toast.add({ title: (error as any)?.message || 'Ошибка при обновлении статуса', color: 'error' })
            return null
        }

        await refresh()
        return data?.data || null
    }

    async function deleteItem(listId: number, itemId: number) {
        const { error } = await api.DELETE('/v1/shopping-lists/{listId}/items/{itemId}', {
            params: { path: { listId, itemId } }
        })
        if (error) {
            toast.add({ title: (error as any)?.message || 'Не удалось удалить товар', color: 'error' })
            return false
        }

        await refresh()
        return true
    }

    return {
        lists,
        pending,
        refresh,
        fetchListDetails,
        createList,
        deleteList,
        addItem,
        toggleItem,
        deleteItem
    }
}
