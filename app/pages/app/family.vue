<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
  layout: 'app'
})

const auth = useAuthStore()
const toast = useToast()
const { families, pending, createFamily, updateFamily, joinFamily } = useFamilies()

const newFamilyName = ref('')
const inviteCodeInput = ref('')
const creating = ref(false)
const joining = ref(false)

// Редактирование названия семьи
const editingFamilyId = ref<number | null>(null)
const editingFamilyName = ref('')
const updating = ref(false)

async function handleCreate() {
  if (!newFamilyName.value.trim()) return
  creating.value = true
  try {
    await createFamily(newFamilyName.value.trim())
    newFamilyName.value = ''
  } catch (e: any) {
    toast.add({ title: e?.message || 'Ошибка при создании семьи', color: 'error' })
  } finally {
    creating.value = false
  }
}

async function handleJoin() {
  if (!inviteCodeInput.value.trim()) return
  joining.value = true
  try {
    await joinFamily(inviteCodeInput.value)
    inviteCodeInput.value = ''
  } catch (e: any) {
    toast.add({ title: e?.message || 'Неверный код приглашения', color: 'error' })
  } finally {
    joining.value = false
  }
}

function startEdit(id: number, currentName: string) {
  editingFamilyId.value = id
  editingFamilyName.value = currentName
}

async function saveEdit(id: number) {
  if (!editingFamilyName.value.trim()) return
  updating.value = true
  try {
    await updateFamily(id, { name: editingFamilyName.value.trim() })
    editingFamilyId.value = null
  } catch (e: any) {
    toast.add({ title: e?.message || 'Не удалось обновить название', color: 'error' })
  } finally {
    updating.value = false
  }
}

function copyInviteCode(code: string) {
  navigator.clipboard.writeText(code)
  toast.add({ title: 'Код скопирован в буфер обмена', color: 'success' })
}
</script>

<template>
  <UContainer class="py-8 space-y-8">
    <div>
      <h1 class="text-2xl font-bold">Семья</h1>
      <p class="text-sm text-gray-500">Создайте семью или присоединитесь по приглашению, чтобы вести общие счета и списки покупок</p>
    </div>

    <!-- Создание и вступление -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <UCard>
        <template #header>
          <h2 class="font-semibold">Создать новую семью</h2>
        </template>
        <form class="flex gap-2" @submit.prevent="handleCreate">
          <UInput v-model="newFamilyName" placeholder="Например: Семья Ларионовых" class="flex-1" required />
          <UButton type="submit" :loading="creating">Создать</UButton>
        </form>
      </UCard>

      <UCard>
        <template #header>
          <h2 class="font-semibold">Присоединиться по коду</h2>
        </template>
        <form class="flex gap-2" @submit.prevent="handleJoin">
          <UInput
              v-model="inviteCodeInput"
              placeholder="10-значный код (например: FAMILY2026)"
              maxlength="10"
              class="flex-1"
              required
          />
          <UButton type="submit" variant="soft" :loading="joining">Вступить</UButton>
        </form>
      </UCard>
    </div>

    <!-- Список семей пользователя -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold">Мои семьи</h2>

      <div v-if="pending" class="text-gray-500">Загрузка...</div>

      <UCard v-else-if="!families.length" class="text-center py-8 text-gray-500">
        Вы пока не состоите ни в одной семье
      </UCard>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UCard v-for="family in families" :key="family.id">
          <div class="space-y-4">
            <div class="flex items-start justify-between gap-2">
              <div v-if="editingFamilyId === family.id" class="flex gap-2 flex-1">
                <UInput v-model="editingFamilyName" size="sm" class="flex-1" />
                <UButton size="xs" :loading="updating" @click="saveEdit(family.id)">Сохранить</UButton>
                <UButton size="xs" variant="ghost" color="neutral" @click="editingFamilyId = null">Отмена</UButton>
              </div>

              <div v-else>
                <div class="flex items-center gap-2">
                  <h3 class="font-bold text-lg">{{ family.name }}</h3>
                  <UButton
                      v-if="family.owner.id === auth.user?.id"
                      icon="i-heroicons-pencil-square"
                      size="xs"
                      variant="ghost"
                      color="neutral"
                      title="Переименовать"
                      @click="startEdit(family.id, family.name)"
                  />
                </div>
                <p class="text-xs text-gray-500">
                  Владелец: {{ family.owner.name }} • Участников: {{ family.members_count }}
                </p>
              </div>
            </div>

            <!-- Блок с инвайт-кодом -->
            <div v-if="family.invite_code" class="p-3 rounded-lg bg-gray-50 dark:bg-gray-900 flex items-center justify-between gap-2">
              <div>
                <p class="text-xs text-gray-500">Код приглашения:</p>
                <p class="font-mono font-semibold text-sm">{{ family.invite_code }}</p>
              </div>
              <UButton
                  icon="i-heroicons-clipboard-document"
                  size="xs"
                  variant="soft"
                  title="Скопировать код"
                  @click="copyInviteCode(family.invite_code)"
              >
                Скопировать
              </UButton>
            </div>
          </div>
        </UCard>
      </div>
    </section>
  </UContainer>
</template>
