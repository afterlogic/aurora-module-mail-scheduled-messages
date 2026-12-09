<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'

import { useMailScheduledMessageInfo } from '../composables/useMailScheduledMessageInfo'

const { visible, scheduledText, cancelSending } = useMailScheduledMessageInfo()
</script>

<template>
  <div v-if="visible" class="appointment appointment_scheduled">
    <div class="fields">
      <div class="row buttons">
        <span class="value value_scheduled">{{ scheduledText }}</span>
        <span class="button" @click="cancelSending()">
          {{ t('MAILSCHEDULEDMESSAGES/ACTION_CANCEL_SENDING') }}
        </span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
export default {
  name: 'MailScheduledMessageInfo',
}
</script>
