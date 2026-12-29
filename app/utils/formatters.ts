import type { components } from '~/types/api'

type TransactionType = components['schemas']['TransactionType']

export function formatTransactionAmount(amount: string, type: TransactionType): string {
    const sign = type === 'income' ? '+' : type === 'expense' ? '−' : '⇄'
    return `${sign} ${amount}`
}

export function formatDateRu(isoDate: string): string {
    return new Date(isoDate).toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    })
}
