import { Suspense } from 'react'
import { NexoraApp } from '@/components/NexoraApp'
import { getCurrentUser } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

export default async function AppPage() {
  const user = await getCurrentUser()
  let vehicles: any[] = []
  let consultations: any[] = []
  let workshops: any[] = []
  let costs: any[] = []
  let categories: any[] = []
  let questions: any[] = []
  let results: any[] = []
  let contacts: any[] = []

  try {
    const payload: any = await getPayloadClient()
    const [workshopResult, costResult, categoryResult, questionResult, orientationResult] = await Promise.all([
      payload.find({ collection: 'workshops', overrideAccess: false, limit: 20 }),
      payload.find({ collection: 'service-costs', overrideAccess: false, limit: 20 }),
      payload.find({ collection: 'failure-categories', overrideAccess: false, limit: 30, sort: 'name' }),
      payload.find({ collection: 'questions', overrideAccess: false, limit: 100, depth: 0, sort: 'order' }),
      payload.find({ collection: 'orientation-results', overrideAccess: false, limit: 50, depth: 0 }),
    ])
    workshops = workshopResult.docs
    costs = costResult.docs
    categories = categoryResult.docs
    questions = questionResult.docs
    results = orientationResult.docs
    if (user) {
      const [vehicleResult, consultationResult, contactResult] = await Promise.all([
        payload.find({ collection: 'vehicles', user, overrideAccess: false, limit: 30, sort: '-createdAt' }),
        payload.find({ collection: 'consultations', user, overrideAccess: false, limit: 20, sort: '-createdAt' }),
        payload.find({ collection: 'trusted-contacts', user, overrideAccess: false, limit: 10, sort: 'name' }),
      ])
      vehicles = vehicleResult.docs
      consultations = consultationResult.docs
      contacts = contactResult.docs
    }
  } catch {
    // The prototype remains usable while the connected backend is warming up.
  }

  return <Suspense><NexoraApp name={user?.fullName || 'Alex'} email={user?.email || ''} phone={user?.phone || ''} signedIn={Boolean(user)} vehicles={vehicles} workshops={workshops} costs={costs} consultations={consultations} categories={categories} questions={questions} results={results} contacts={contacts} /></Suspense>
}
