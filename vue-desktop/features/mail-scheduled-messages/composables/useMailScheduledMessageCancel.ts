import { ref } from 'vue'
import type { Router } from 'vue-router'

import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import {
  hideLoading,
  showLoading,
  showReport,
} from '@/commons/composables/useReportPanel'
import { useModal } from '@/commons/composables/useModal'
import { showErrorByCode } from '@/commons/utils/apiErrors'
import { t } from '@/commons/i18n/i18n'
import { composePopupMinimized } from '@/features/mail-compose/composables/useComposePopup'
import { useComposeLifecycleStore } from '@/features/mail-compose/stores/composeLifecycle.store'
import { onComposeMessageLoaded } from '@/features/mail-compose/utils/composeEvents'
import { formatMessageUidsForStringParam } from '@/features/mail/utils/mailApiUids'
import { navigateToComposeDraft } from '@/features/mail/utils/composeNavigation'

import ConfirmCancelScheduledMessageModal, {
  type CancelScheduledMessageAnswer,
} from '../components/ConfirmCancelScheduledMessageModal.vue'

interface PendingScheduledCancel {
  accountId: number
  accountEmail: string
  folderFullName: string
  messageUid: string
}

const pendingScheduledCancel = ref<PendingScheduledCancel | null>(null)

let cancelHandlerRegistered = false

async function deleteScheduledMessage(
  accountId: number,
  folderFullName: string,
  messageUid: string,
): Promise<void> {
  const response = await getAjax().post({
    module: 'Mail',
    method: 'DeleteMessages',
    parameters: {
      AccountID: accountId,
      Folder: folderFullName,
      Uids: formatMessageUidsForStringParam([messageUid]),
    },
  })

  if (isFailedApiResult(response.Result)) {
    if (shouldDisplayApiError(response.ErrorCode)) {
      showErrorByCode(response)
    }

    throw new Error('DeleteMessages API request failed')
  }
}

async function confirmAnotherMessageComposed(): Promise<CancelScheduledMessageAnswer> {
  const { openModal } = useModal()
  const { promise } = openModal<CancelScheduledMessageAnswer>(
    ConfirmCancelScheduledMessageModal,
    {},
    {
      rootClass: 'confirm popup',
      closeOnBackdropClick: false,
      closeOnEscape: true,
      escapeAction: 'resolve',
    },
  )

  try {
    return (await promise) ?? 'cancel'
  } catch {
    return 'cancel'
  }
}

export function registerScheduledCancelHandler(): void {
  if (cancelHandlerRegistered) {
    return
  }

  cancelHandlerRegistered = true

  onComposeMessageLoaded(async (params) => {
    const pending = pendingScheduledCancel.value

    if (!pending) {
      return
    }

    if (
      params.accountId !== pending.accountId ||
      params.folderFullName !== pending.folderFullName ||
      params.messageUid !== pending.messageUid
    ) {
      return
    }

    const scheduledFolder = pending.folderFullName
    const scheduledUid = pending.messageUid
    const accountId = pending.accountId

    pendingScheduledCancel.value = null

    await params.saveDraft()
    await deleteScheduledMessage(accountId, scheduledFolder, scheduledUid)
    showReport(t('MAILSCHEDULEDMESSAGES/REPORT_SENDING_CANCELED'))
  })
}

export function useMailScheduledMessageCancel() {
  const lifecycleStore = useComposeLifecycleStore()

  async function cancelScheduledSending(
    accountId: number,
    accountEmail: string,
    folderFullName: string,
    messageUid: string,
    router: Router,
  ): Promise<void> {
    if (accountId === 0 || messageUid === '') {
      return
    }

    if (lifecycleStore.isVisible && lifecycleStore.hasUnsavedChanges()) {
      composePopupMinimized.value = false
      lifecycleStore.setDisableAutosave(true)

      const answer = await confirmAnotherMessageComposed()

      switch (answer) {
        case 'discard':
          lifecycleStore.commit()
          break
        case 'save-as-draft':
          if (lifecycleStore.hasUnsavedChanges()) {
            await lifecycleStore.autosaveDraft(false)
          }
          break
        case 'cancel':
          showLoading(t('MAILSCHEDULEDMESSAGES/ERROR_SENDING_CANCELED'))
          window.setTimeout(() => {
            hideLoading()
          }, 10000)
          lifecycleStore.setDisableAutosave(false)
          return
      }

      lifecycleStore.setDisableAutosave(false)
    }

    pendingScheduledCancel.value = {
      accountId,
      accountEmail,
      folderFullName,
      messageUid,
    }

    await navigateToComposeDraft(router, accountId, accountEmail, folderFullName, messageUid)
  }

  return {
    cancelScheduledSending,
  }
}
