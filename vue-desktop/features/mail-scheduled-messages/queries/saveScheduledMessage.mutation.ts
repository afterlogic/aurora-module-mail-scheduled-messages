import { useMutation } from '@tanstack/vue-query'

import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import { showErrorByCode } from '@/commons/utils/apiErrors'

import type { SendMessageParams } from '@/features/mail-compose/queries/sendMessage.mutation'

export interface SaveScheduledMessageParams extends SendMessageParams {
  ScheduleDateTime: number
}

export function useSaveScheduledMessageMutation() {
  return useMutation({
    mutationFn: async (params: SaveScheduledMessageParams) => {
      const response = await getAjax().post({
        module: 'MailScheduledMessages',
        method: 'SaveScheduledMessage',
        parameters: params,
      })

      if (isFailedApiResult(response.Result)) {
        if (shouldDisplayApiError(response.ErrorCode)) {
          showErrorByCode(response)
        }

        throw new Error('SaveScheduledMessage API request failed')
      }

      return response.Result
    },
  })
}
