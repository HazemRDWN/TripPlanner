import { delay, http, HttpResponse } from 'msw'
import { mockSettings } from './settings'

const serverActivities = new Map()

const makeServerCopy = (activity) => ({
  ...activity,
  title: `${activity.title} (edited on server)`,
  cost: activity.cost + 50,
  version: activity.version + 1,
  lastModifiedAt: new Date().toISOString(),
})

export const handlers = [
  http.post('/api/sync', async ({ request }) => {
    const body = await request.json()

    await delay(mockSettings.latencyMs)

    if (mockSettings.failMode === '500') {
      return HttpResponse.json({ message: 'Simulated server error' }, { status: 500 })
    }

    if (
      mockSettings.failMode === '409' &&
      (body.type === 'edit' || body.type === 'move') &&
      !body.force
    ) {
      const current = serverActivities.get(body.activity.id) ?? body.activity
      const serverActivity = makeServerCopy(current)
      serverActivities.set(serverActivity.id, serverActivity)

      return HttpResponse.json({ message: 'Version conflict', serverActivity }, { status: 409 })
    }

    if (body.type === 'delete' && body.activity?.id) {
      serverActivities.delete(body.activity.id)
    } else if (body.activity?.id) {
      const current = serverActivities.get(body.activity.id)
      if (
        current &&
        !body.force &&
        Date.parse(current.lastModifiedAt) > Date.parse(body.activity.lastModifiedAt)
      ) {
        return HttpResponse.json(
          { message: 'Version conflict', serverActivity: current },
          { status: 409 },
        )
      }
      serverActivities.set(body.activity.id, body.activity)
    }

    return HttpResponse.json({ ok: true, serverTime: new Date().toISOString() })
  }),
]
