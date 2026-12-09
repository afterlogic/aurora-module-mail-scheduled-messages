import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { useSettingsStore } from '@/commons/store'
import { formatScheduledAtText } from '@/features/mail-scheduled-messages/utils/scheduleText'
import { useMailMessageViewerContext } from '@/features/mail/composables/useMailMessageViewerContext'
import { useMailCurrentAccountId } from '@/features/mail/composables/useMailCurrentAccountId'

import { useMailScheduledMessageCancel } from './useMailScheduledMessageCancel'

export function useMailScheduledMessageInfo() {
  const router = useRouter()
  const settingsStore = useSettingsStore()
  const viewer = useMailMessageViewerContext()
  const { currentAccount } = useMailCurrentAccountId()
  const { cancelScheduledSending } = useMailScheduledMessageCancel()

  const visible = computed(
    () =>
      settingsStore.mailScheduledMessagesModuleSettings.isAvailable &&
      viewer.isCurrentScheduledFolder.value &&
      viewer.scheduleTimestamp.value > 0,
  )

  const scheduledText = computed(() => {
    if (!visible.value) {
      return ''
    }

    return formatScheduledAtText(
      viewer.scheduleTimestamp.value,
      settingsStore.mailMessageViewerSettings.use24HourTimeFormat,
    )
  })

  async function cancelSending(): Promise<void> {
    const message = viewer.message.value
    const account = currentAccount.value

    if (!message || !account) {
      return
    }

    await cancelScheduledSending(
      message.accountId,
      account.Email,
      message.folder,
      message.uid,
      router,
    )
  }

  return {
    visible,
    scheduledText,
    cancelSending,
  }
}
