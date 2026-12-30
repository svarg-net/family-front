<script setup lang="ts">
import type { AddShoppingItemRequest, ShoppingListResource } from '~/composables/useShoppingLists'

definePageMeta({
  middleware: 'auth',
  layout: 'app'
})

const isCreateOpen = ref(false)
const selectedFamilyFilter = ref<'all' | 'private' | number>('all')

const {
  lists,
  pending,
  fetchListDetails,
  createList,
  deleteList,
  addItem,
  toggleItem,
  deleteItem
} = useShoppingLists()

const { families } = useFamilies()

const filteredLists = computed(() => {
  if (selectedFamilyFilter.value === 'all') return lists.value
  if (selectedFamilyFilter.value === 'private') {
    return lists.value.filter(l => l.visibility === 'private')
  }
  return lists.value.filter(l => l.visibility === 'family' && l.family?.id === selectedFamilyFilter.value)
})

const activeListId = ref<number | null>(null)
const activeList = ref<ShoppingListResource | null>(null)
const loadingDetails = ref(false)

async function selectList(id: number) {
  activeListId.value = id
  loadingDetails.value = true
  try {
    activeList.value = await fetchListDetails(id)
  } finally {
    loadingDetails.value = false
  }
}

watch(
    filteredLists,
    (newLists) => {
      if (!newLists.length) {
        activeListId.value = null
        activeList.value = null
        return
      }
      if (!activeListId.value || !newLists.some(l => l.id === activeListId.value)) {
        selectList(newLists[0]!.id)
      }
    },
    { immediate: true }
)

async function handleCreateList(payload: any) {
  const created = await createList(payload)
  if (created?.id) await selectList(created.id)
}

async function handleDeleteList(list: ShoppingListResource) {
  if (!window.confirm(`Удалить список «${list.name}»?`)) return
  const ok = await deleteList(list.id)
  if (ok && activeListId.value === list.id) {
    activeListId.value = null
    activeList.value = null
  }
}

async function handleAddItem(listId: number, payload: AddShoppingItemRequest) {
  await addItem(listId, payload)
  activeList.value = await fetchListDetails(listId)
}

async function handleToggleItem(listId: number, itemId: number) {
  const target = activeList.value?.items?.find(i => i.id === itemId)
  if (target) target.is_bought = !target.is_bought

  const updated = await toggleItem(listId, itemId)
  if (!updated && target) target.is_bought = !target.is_bought
}

async function handleDeleteItem(listId: number, itemId: number) {
  const ok = await deleteItem(listId, itemId)
  if (ok && activeList.value?.items) {
    activeList.value.items = activeList.value.items.filter(i => i.id !== itemId)
  }
}
</script>

<template>
  <UContainer class="py-8 space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold">Списки покупок</h1>
        <p class="text-sm text-gray-500">Совместные списки для семьи и личных покупок</p>
      </div>
      <UButton icon="i-heroicons-plus" @click="isCreateOpen = true">
        Новый список
      </UButton>
    </div>

    <!-- Фильтр по семьям -->
    <div class="flex flex-wrap gap-2">
      <UButton
          size="sm"
          :variant="selectedFamilyFilter === 'all' ? 'solid' : 'soft'"
          :color="selectedFamilyFilter === 'all' ? 'primary' : 'neutral'"
          @click="selectedFamilyFilter = 'all'"
      >
        Все ({{ lists.length }})
      </UButton>
      <UButton
          size="sm"
          :variant="selectedFamilyFilter === 'private' ? 'solid' : 'soft'"
          :color="selectedFamilyFilter === 'private' ? 'primary' : 'neutral'"
          @click="selectedFamilyFilter = 'private'"
      >
        Личные
      </UButton>
      <UButton
          v-for="family in families"
          :key="family.id"
          size="sm"
          :variant="selectedFamilyFilter === family.id ? 'solid' : 'soft'"
          :color="selectedFamilyFilter === family.id ? 'primary' : 'neutral'"
          @click="selectedFamilyFilter = family.id"
      >
        {{ family.name }}
      </UButton>
    </div>

    <div v-if="pending" class="py-10 text-center text-gray-500">
      Загрузка списков...
    </div>

    <UCard v-else-if="!filteredLists.length" class="py-10 text-center space-y-3">
      <p class="text-gray-500">В этой категории пока нет списков покупок</p>
      <UButton variant="soft" @click="isCreateOpen = true">
        Создать первый список
      </UButton>
    </UCard>

    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <ShoppingListsSidebar
          class="lg:col-span-4"
          :lists="filteredLists"
          :active-list-id="activeListId"
          @select="selectList"
          @delete="handleDeleteList"
      />

      <ShoppingListDetails
          class="lg:col-span-8"
          :list="activeList"
          :loading="loadingDetails"
          :on-add-item="handleAddItem"
          :on-toggle-item="handleToggleItem"
          :on-delete-item="handleDeleteItem"
      />
    </div>

    <ShoppingCreateListModal
        v-model:open="isCreateOpen"
        :on-submit="handleCreateList"
    />
  </UContainer>
</template>
