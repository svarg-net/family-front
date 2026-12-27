import createClient from 'openapi-fetch'
import type { paths } from '~/types/api'

export const useApi = () => {
    const config = useRuntimeConfig()
    const token = useCookie<string | null>('auth_token', {
        maxAge: 60 * 60 * 24 * 30 // 30 дней
    })

    const baseUrl = import.meta.server
        ? (config.apiInternalBase as string)
        : config.public.apiBase

    const client = createClient<paths>({ baseUrl })

    client.use({
        onRequest({ request }) {
            request.headers.set('Accept', 'application/json')
            if (token.value) {
                request.headers.set('Authorization', `Bearer ${token.value}`)
            }
            return request
        },
        onResponse({ response }) {
            if (response.status === 401) {
                token.value = null
                navigateTo('/login')
            }
            return response
        }
    })

    return client
}
