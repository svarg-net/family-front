<script setup lang="ts">
import type { ShoppingListResource } from '~/composables/useShoppingLists'

defineProps<{
  lists: ShoppingListResource[]
  activeListId: number | null
}>()

const emit = defineEmits<{
  select: [id: number]
  delete: [list: ShoppingListResource]
}>()
</script>

<template>
  <div class="space-y-3">
    <UCard
        v-for="list in lists"
        :key="list.id"
        class="cursor-pointer transition ring-1"
        :class="activeListId === list.id
        ? 'ring-primary-500 bg-primary-50/30 dark:bg-primary-950/20'
        : 'ring-transparent hover:ring-gray-300 dark:hover:ring-gray-700'"
        @click="emit('select', list.id)"
    >
      <div class="space-y-2">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <h3 class="font-semibold truncate">{{ list.name }}</h3>
            <div class="flex items-center gap-2 mt-1 flex-wrap">
              <UBadge size="xs" :color="list.visibility === 'family' ? 'primary' : 'neutral'" variant="subtle">
                {{ list.visibility === 'family' ? 'Семейный' : 'Личный' }}
              </UBadge>
              <span v-if="list.family" class="text-xs text-gray-500 truncate">
                {{ list.family.name }}
              </span>
            </div>
          </div>

          <UButton
              icon="i-heroicons-trash"
              size="xs"
              variant="ghost"
              color="error"
              title="Удалить список"
              @click.stop="emit('delete', list)"
          />
        </div>

        <div class="flex items-center justify-between text-xs text-gray-500 pt-1">
          <span>Куплено: {{ list.bought_items_count }} из {{ list.items_count }}</span>
          <span v-if="list.items_count > 0">
            {{ Math.round((list.bought_items_count / list.items_count) * 100) }}%
          </span>
        </div>
        <UProgress
            :model-value="list.items_count ? (list.bought_items_count / list.items_count) * 100 : 0"
            size="xs"
        />
      </div>
    </UCard>
  </div>
</template>
