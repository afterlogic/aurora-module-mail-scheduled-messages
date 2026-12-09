<script setup lang="ts">
import { onMounted } from 'vue'

import { useModalInstance } from '@/commons/composables/useModalInstance'
import { t } from '@/commons/i18n/i18n'

export type CancelScheduledMessageAnswer = 'discard' | 'save-as-draft' | 'cancel'

const { resolve, registerEnterHandler } = useModalInstance()

function discard(): void {
  resolve('discard')
}

function saveAsDraft(): void {
  resolve('save-as-draft')
}

function cancel(): void {
  resolve('cancel')
}

onMounted(() => {
  registerEnterHandler(saveAsDraft)
})
</script>

<template>
  <span class="text">{{ t('MAILSCHEDULEDMESSAGES/CONFIRM_ANOTHER_MESSAGE_COMPOSED') }}</span>
  <div class="buttons">
    <span class="button success" @click="discard">
      {{ t('MAILWEBCLIENT/ACTION_DISCARD') }}
    </span>
    <span class="button success" @click="saveAsDraft">
      {{ t('MAILWEBCLIENT/ACTION_SAVE_DRAFT') }}
    </span>
    <span class="button secondary_button" @click="cancel">
      {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
    </span>
  </div>
</template>

<script lang="ts">
export default {
  name: 'ConfirmCancelScheduledMessageModal',
}
</script>
