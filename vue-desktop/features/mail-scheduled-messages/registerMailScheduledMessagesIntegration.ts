import { registerScheduledCancelHandler } from './composables/useMailScheduledMessageCancel'
import { registerMailScheduledMessagesComposePlugin } from './registerComposeScheduledSendPlugin'

let mailScheduledMessagesIntegrationRegistered = false

export function registerMailScheduledMessagesIntegration(): void {
  if (mailScheduledMessagesIntegrationRegistered) {
    return
  }

  registerMailScheduledMessagesComposePlugin()
  registerScheduledCancelHandler()

  mailScheduledMessagesIntegrationRegistered = true
}
