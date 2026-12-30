<script setup lang="ts">
import type { AddShoppingItemRequest, ShoppingListResource } from '~/composables/useShoppingLists'

const props = defineProps<{
  list: ShoppingListResource | null
  loading: boolean
  onAddItem: (listId: number, payload: AddShoppingItemRequest) => Promise<void>
  onToggleItem: (listId: number, itemId: number) => Promise<void>
  onDeleteItem: (listId: number, itemId: number) => Promise<void>
}>()

const toast = useToast()
const addingItem = ref(false)

const newItem = reactive({
  name: '',
  quantity: 1,
  unit: 'шт' as NonNullable<AddShoppingItemRequest['unit']>,
  estimated_price: undefined as number | undefined
})

const units = [
  { label: 'шт', value: 'шт' },
  { label: 'кг', value: 'кг' },
  { label: 'г', value: 'г' },
  { label: 'л', value: 'л' },
  { label: 'мл', value: 'мл' },
  { label: 'уп', value: 'уп' }
]

const sortedItems = computed(() => {
  const items = props.list?.items || []
  return [...items].sort((a, b) => Number(a.is_bought) - Number(b.is_bought))
})

async function handleAdd() {
  if (!props.list || !newItem.name.trim()) return
  addingItem.value = true

  try {
    await props.onAddItem(props.list.id, {
      name: newItem.name.trim(),
      quantity: Number(newItem.quantity) || 1,
      unit: newItem.unit,
      estimated_price: newItem.estimated_price ? Number(newItem.estimated_price) : null
    })
    newItem.name = ''
    newItem.quantity = 1
    newItem.estimated_price = undefined
  } catch (e: any) {
    toast.add({ title: e?.message || 'Ошибка при добавлении товара', color: 'error' })
  } finally {
    addingItem.value = false
  }
}
</script>

<template>
  <UCard>
    <div v-if="loading" class="py-10 text-center text-gray-500">
      Загрузка товаров...
    </div>

    <div v-else-if="list" class="space-y-5">
      <div>
        <h2 class="text-xl font-bold">{{ list.name }}</h2>
        <p v-if="list.description" class="text-sm text-gray-500 mt-0.5">
          {{ list.description }}
        </p>
      </div>

      <!-- Форма быстрого добавления товара -->
      <form class="flex flex-col sm:flex-row gap-2" @submit.prevent="handleAdd">
        <UInput
            v-model="newItem.name"
            placeholder="Что нужно купить? (например: Молоко)"
            class="flex-1"
            required
        />
        <div class="flex gap-2">
          <UInput
              v-model.number="newItem.quantity"
              type="number"
              step="0.01"
              min="0.01"
              class="w-20"
          />
          <USelect v-model="newItem.unit" :items="units" class="w-20" />
          <UInput
              v-model.number="newItem.estimated_price"
              type="number"
              step="0.01"
              min="0"
              placeholder="Цена"
              class="w-24"
          />
          <UButton type="submit" icon="i-heroicons-plus" :loading="addingItem">
            Добавить
          </UButton>
        </div>
      </form>

      <!-- Список позиций -->
      <div v-if="!sortedItems.length" class="py-8 text-center text-gray-500 text-sm">
        Список пока пуст — добавьте первый товар выше
      </div>

      <div v-else class="divide-y divide-gray-200 dark:divide-gray-800">
        <div
            v-for="item in sortedItems"
            :key="item.id"
            class="py-3 flex items-center justify-between gap-3 group"
        >
          <button
              type="button"
              class="flex items-center gap-3 text-left flex-1 min-w-0"
              @click="onToggleItem(list.id, item.id)"
          >
            <UIcon
                :name="item.is_bought ? 'i-heroicons-check-circle-solid' : 'i-heroicons-stop'"
                class="w-5 h-5 shrink-0 transition"
                :class="item.is_bought ? 'text-green-500' : 'text-gray-400'"
            />
            <span
                class="truncate transition"
                :class="item.is_bought ? 'line-through text-gray-400' : 'font-medium'"
            >
              {{ item.name }}
            </span>
            <span class="text-xs text-gray-500 shrink-0">
              {{ item.quantity }} {{ item.unit || 'шт' }}
            </span>
            <span v-if="item.estimated_price" class="text-xs text-gray-400 shrink-0">
              (~{{ item.estimated_price }})
            </span>
          </button>

          <UButton
              icon="i-heroicons-trash"
              size="xs"
              variant="ghost"
              color="neutral"
              title="Удалить позицию"
              @click="onDeleteItem(list.id, item.id)"
          />
        </div>
      </div>
    </div>
  </UCard>
</template>
