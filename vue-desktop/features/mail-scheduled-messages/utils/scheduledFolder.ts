import type { MailScheduledMessagesModuleSettings } from '@/commons/store'
import type { MailFolder, MailFolderTree } from '@/features/mail/utils/mailFolder'

export function isScheduledFolderName(
  folderName: string,
  scheduledFolderName: string,
): boolean {
  return folderName === scheduledFolderName
}

export function isScheduledFolder(
  folder: MailFolder | null | undefined,
  scheduledFolderName: string,
): boolean {
  if (!folder) {
    return false
  }

  return folder.isScheduledStorage || isScheduledFolderName(folder.name, scheduledFolderName)
}

export function applyScheduledFolderProperties(
  tree: MailFolderTree | null,
  settings: MailScheduledMessagesModuleSettings,
): MailFolderTree | null {
  if (!tree || !settings.isAvailable || settings.scheduledFolderName === '') {
    return tree
  }

  function walk(folder: MailFolder): void {
    if (isScheduledFolderName(folder.name, settings.scheduledFolderName)) {
      folder.isScheduledStorage = true
      folder.showTotalInsteadUnseenCount = true
    }

    for (const child of folder.children) {
      walk(child)
    }
  }

  for (const folder of tree.collection) {
    walk(folder)
  }

  return tree
}
