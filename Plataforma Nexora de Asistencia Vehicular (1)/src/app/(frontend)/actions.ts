'use server'

import { redirect } from 'next/navigation'
import { clearSession, createSession, getCurrentUser } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

export type FormState = { ok: boolean; message: string; errors?: Record<string, string> }

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function registerAction(_: FormState, formData: FormData): Promise<FormState> {
  const fullName = String(formData.get('fullName') ?? '').trim()
  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase()
  const phone = String(formData.get('phone') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  const confirmation = String(formData.get('confirmation') ?? '')
  const accepted = formData.get('accepted') === 'on'
  const errors: Record<string, string> = {}

  if (fullName.length < 3) errors.fullName = 'Escribe tu nombre completo.'
  if (!emailPattern.test(email)) errors.email = 'Escribe un correo válido.'
  if (phone.length < 8) errors.phone = 'Escribe un teléfono válido.'
  if (password.length < 8) errors.password = 'Usa al menos 8 caracteres.'
  if (password !== confirmation) errors.confirmation = 'Las contraseñas no coinciden.'
  if (!accepted) errors.accepted = 'Debes aceptar los términos y el aviso de privacidad.'
  if (Object.keys(errors).length)
    return { ok: false, message: 'Revisa los campos marcados.', errors }

  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'users',
      overrideAccess: false,
      data: { fullName, email, phone, password },
    })
    await createSession(email, password)
  } catch {
    return {
      ok: false,
      message: 'No pudimos crear la cuenta. Es posible que el correo ya esté registrado.',
    }
  }
  redirect('/app')
}

export async function loginAction(_: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase()
  const password = String(formData.get('password') ?? '')
  if (!emailPattern.test(email) || !password)
    return { ok: false, message: 'Escribe tu correo y contraseña.' }
  try {
    await createSession(email, password)
  } catch {
    return { ok: false, message: 'Correo o contraseña incorrectos.' }
  }
  redirect('/app')
}

export async function logoutAction() {
  await clearSession()
  redirect('/')
}

export async function addVehicleAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, message: 'Inicia sesión para guardar vehículos.' }

  const type = String(formData.get('type') ?? '')
  const brand = String(formData.get('brand') ?? '').trim()
  const model = String(formData.get('model') ?? '').trim()
  const year = Number(formData.get('year'))
  const notes = String(formData.get('notes') ?? '')
    .trim()
    .slice(0, 1000)
  const vehicleId = String(formData.get('vehicleId') ?? '').trim()
  if (!['car', 'motorcycle'].includes(type) || !brand || !model || year < 1950 || year > 2100) {
    return { ok: false, message: 'Completa los datos obligatorios del vehículo.' }
  }

  const payload = await getPayloadClient()
  if (vehicleId) {
    await payload.update({
      collection: 'vehicles',
      id: vehicleId,
      user,
      overrideAccess: false,
      data: { type: type as 'car' | 'motorcycle', brand, model, year, notes },
    })
    return { ok: true, message: 'Vehículo actualizado correctamente.' }
  }
  await payload.create({
    collection: 'vehicles',
    user,
    overrideAccess: false,
    data: { owner: user.id, type: type as 'car' | 'motorcycle', brand, model, year, notes },
  })
  return { ok: true, message: 'Vehículo guardado correctamente.' }
}

export async function deleteVehicleAction(vehicleId: string): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, message: 'Inicia sesión para administrar vehículos.' }
  if (!vehicleId) return { ok: false, message: 'Vehículo no válido.' }
  try {
    const payload = await getPayloadClient()
    await payload.delete({ collection: 'vehicles', id: vehicleId, user, overrideAccess: false })
    return { ok: true, message: 'Vehículo eliminado.' }
  } catch {
    return {
      ok: false,
      message: 'No fue posible eliminar el vehículo. Puede tener consultas asociadas.',
    }
  }
}

export async function updateProfileAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, message: 'Inicia sesión para actualizar tu perfil.' }
  const fullName = String(formData.get('fullName') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  const errors: Record<string, string> = {}
  if (fullName.length < 3) errors.fullName = 'Escribe tu nombre completo.'
  if (phone.length < 8) errors.phone = 'Escribe un teléfono válido.'
  if (password && password.length < 8)
    errors.password = 'La nueva contraseña debe tener al menos 8 caracteres.'
  if (Object.keys(errors).length)
    return { ok: false, message: 'Revisa los campos marcados.', errors }
  try {
    const payload = await getPayloadClient()
    await payload.update({
      collection: 'users',
      id: user.id,
      user,
      overrideAccess: false,
      data: { fullName, phone, ...(password ? { password } : {}) },
    })
    return { ok: true, message: 'Perfil actualizado correctamente.' }
  } catch {
    return { ok: false, message: 'No fue posible actualizar el perfil.' }
  }
}

export async function deleteAccountAction(): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, message: 'No existe una sesión activa.' }
  try {
    const payload = await getPayloadClient()
    await payload.delete({
      collection: 'consultations',
      user,
      overrideAccess: false,
      where: { owner: { equals: user.id } },
    })
    await payload.delete({
      collection: 'trusted-contacts',
      user,
      overrideAccess: false,
      where: { owner: { equals: user.id } },
    })
    await payload.delete({
      collection: 'vehicles',
      user,
      overrideAccess: false,
      where: { owner: { equals: user.id } },
    })
    await payload.delete({ collection: 'users', id: user.id, user, overrideAccess: false })
    await clearSession()
    return { ok: true, message: 'Cuenta eliminada.' }
  } catch {
    return { ok: false, message: 'No fue posible eliminar la cuenta. Inténtalo nuevamente.' }
  }
}

export async function addTrustedContactAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, message: 'Inicia sesión para agregar un contacto.' }
  const name = String(formData.get('contactName') ?? '').trim()
  const phone = String(formData.get('contactPhone') ?? '').trim()
  const relationship = String(formData.get('relationship') ?? '').trim()
  if (name.length < 2 || phone.length < 8)
    return { ok: false, message: 'Escribe un nombre y teléfono válidos.' }
  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'trusted-contacts',
      user,
      overrideAccess: false,
      data: { owner: user.id, name, phone, relationship },
    })
    return { ok: true, message: 'Contacto de confianza guardado.' }
  } catch {
    return { ok: false, message: 'No fue posible guardar el contacto.' }
  }
}

export async function saveConsultationAction(input: {
  vehicleId: string
  categoryId: string
  categoryLabel: string
  resultId: string
  resultSummary: string
  answers: { question: string; answer: string }[]
}): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, message: 'Inicia sesión para guardar la consulta.' }

  const categoryLabel = input.categoryLabel.trim().slice(0, 160)
  const resultSummary = input.resultSummary.trim().slice(0, 1000)
  const answers = input.answers
    .slice(0, 30)
    .map((item) => ({
      question: String(item.question).trim().slice(0, 500),
      answer: String(item.answer).trim().slice(0, 500),
    }))
    .filter((item) => item.question && item.answer)

  if (
    !input.vehicleId ||
    !input.categoryId ||
    !input.resultId ||
    !categoryLabel ||
    !resultSummary ||
    !answers.length
  ) {
    return { ok: false, message: 'La consulta está incompleta y no se puede guardar.' }
  }

  try {
    const payload = await getPayloadClient()
    const eligibleVehicle = await payload.find({
      collection: 'vehicles',
      user,
      overrideAccess: false,
      limit: 1,
      where: { id: { equals: input.vehicleId } },
    })
    if (!eligibleVehicle.docs.length)
      return { ok: false, message: 'El vehículo seleccionado no pertenece a tu cuenta.' }

    await payload.create({
      collection: 'consultations',
      user,
      overrideAccess: false,
      data: {
        owner: user.id,
        vehicle: input.vehicleId,
        category: input.categoryId,
        categoryLabel,
        result: input.resultId,
        resultSummary,
        answers,
        status: 'saved',
      },
    })
    return { ok: true, message: 'Consulta guardada en tu historial.' }
  } catch {
    return { ok: false, message: 'No fue posible guardar la consulta. Inténtalo nuevamente.' }
  }
}
