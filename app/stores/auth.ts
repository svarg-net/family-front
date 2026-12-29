import { defineStore } from 'pinia'
import type { components } from '~/types/api'

type UserResource = components['schemas']['UserResource']
type LoginRequest = components['schemas']['LoginRequest']
type RegisterRequest = components['schemas']['RegisterRequest']

export const useAuthStore = defineStore('auth', () => {
    const user = ref<UserResource | null>(null)
    const token = useCookie<string | null>('auth_token', {
        maxAge: 60 * 60 * 24 * 30
    })
    const api = useApi()

    const isAuthenticated = computed(() => !!token.value)

    async function login(credentials: LoginRequest) {
        const { data, error } = await api.POST('/v1/auth/login', {
            body: credentials
        })

        if (error) throw error

        if (data?.data) {
            token.value = data.data.token
            user.value = data.data.user
        }
    }

    async function register(payload: RegisterRequest) {
        const { data, error } = await api.POST('/v1/auth/register', {
            body: payload
        })

        if (error) throw error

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

    return { user, token, isAuthenticated, login, register, fetchUser, logout }
})
