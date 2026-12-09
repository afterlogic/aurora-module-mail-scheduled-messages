import { useSettingsStore } from '@/commons/store'
import { getComposeActiveBridge } from '@/features/mail-compose/utils/composeActiveBridge'
import { registerComposeSendDropdownController } from '@/features/mail-compose/utils/composePluginRegistry'

export function registerMailScheduledMessagesComposePlugin(): void {
  registerComposeSendDropdownController({
    id: 'MailScheduledMessages',
    labelKey: 'MAILSCHEDULEDMESSAGES/ACTION_SCHEDULE_SENDING',
    isVisible: () => useSettingsStore().mailScheduledMessagesModuleSettings.isAvailable,
    isEnabled: () => getComposeActiveBridge()?.getScheduledSend()?.canScheduleSend.value ?? false,
    onClick: () => {
      void getComposeActiveBridge()?.getScheduledSend()?.openSchedulePopup()
    },
  })
}
