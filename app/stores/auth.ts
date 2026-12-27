import { defineStore } from 'pinia'
import type { components } from '~/types/api'

type UserResource = components['schemas']['UserResource']
type LoginRequest = components['schemas']['LoginRequest']

export const useAuthStore = defineStore('auth', () => {
    const user = ref<UserResource | null>(null)
    const token = useCookie<string | null>('auth_token')
    const api = useApi()

    const isAuthenticated = computed(() => !!token.value)

    async function login(credentials: LoginRequest) {
        const { data, error } = await api.POST('/v1/auth/login', {
            body: credentials
        })

        if (error) {
            throw error
        }

        if (data?.data) {
            token.value = data.data.token
            user.value = data.data.user
        }
    }

    async function fetchUser() {
        if (!token.value) return
        const { data } = await api.GET('/v1/auth/me')
        if (data?.data) {
            user.value = data.data
        }
    }

    async function logout() {
        await api.POST('/v1/auth/logout')
        token.value = null
        user.value = null
        navigateTo('/login')
    }

    return { user, token, isAuthenticated, login, fetchUser, logout }
})
