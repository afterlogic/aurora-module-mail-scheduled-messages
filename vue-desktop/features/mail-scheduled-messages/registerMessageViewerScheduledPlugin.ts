import { registerMessageViewerPaneController } from '@/features/mail/registerMessageViewerController'

import MailScheduledMessageInfo from './components/MailScheduledMessageInfo.vue'

export function registerMailScheduledMessagesMessageViewerPlugin(): void {
  registerMessageViewerPaneController(
    'MailScheduledMessages',
    'BeforeMessageBody',
    MailScheduledMessageInfo,
  )
}
