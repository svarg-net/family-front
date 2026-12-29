import type { components } from '~/types/api'

export type FamilyResource = components['schemas']['FamilyResource']
export type UpdateFamilyRequest = components['schemas']['UpdateFamilyRequest']

export const useFamilies = () => {
    const api = useApi()
    const toast = useToast()

    const { data: familiesRes, pending, refresh } = useAsyncData(
        'families-list',
        async () => {
            const { data, error } = await api.GET('/v1/families', {})
            if (error) throw error
            return data?.data || []
        }
    )

    const families = computed<FamilyResource[]>(() => familiesRes.value || [])

    async function createFamily(name: string) {
        const { error } = await api.POST('/v1/families', {
            body: { name }
        })
        if (error) throw error

        toast.add({ title: 'Семья создана', color: 'success' })
        await refresh()
    }

    async function updateFamily(id: number, payload: UpdateFamilyRequest) {
        const { error } = await api.PUT('/v1/families/{id}', {
            params: { path: { id } },
            body: payload
        })
        if (error) throw error

        toast.add({ title: 'Данные семьи обновлены', color: 'success' })
        await refresh()
    }

    async function joinFamily(inviteCode: string) {
        const { error } = await api.POST('/v1/families/join', {
            body: { invite_code: inviteCode.trim() }
        })
        if (error) throw error

        toast.add({ title: 'Вы присоединились к семье', color: 'success' })
        await refresh()
    }

    async function removeMember(familyId: number, userId: number) {
        const { error } = await api.DELETE('/v1/families/{family}/members/{user}', {
            params: { path: { family: familyId, user: userId } }
        })
        if (error) {
            toast.add({ title: (error as any)?.message || 'Не удалось удалить участника', color: 'error' })
            return
        }

        toast.add({ title: 'Участник удалён из семьи', color: 'neutral' })
        await refresh()
    }

    return {
        families,
        pending,
        refresh,
        createFamily,
        updateFamily,
        joinFamily,
        removeMember
    }
}
