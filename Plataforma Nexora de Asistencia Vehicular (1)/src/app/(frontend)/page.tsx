import Image from 'next/image'
import Link from 'next/link'
import { Brand } from '@/components/Brand'
import {
  GuidedConsultationPreview,
  type PreviewCategory,
  type PreviewQuestion,
} from '@/components/GuidedConsultationPreview'
import { PublicWorkshopMap } from '@/components/PublicWorkshopMap'
import { getPayloadClient } from '@/lib/payload'

type PublicWorkshop = {
  id: string | number
  name: string
  address: string
  latitude?: number | null
  longitude?: number | null
  services?: string | null
}

type PublicCost = {
  id: string | number
  name: string
  description: string
  minimumPrice?: number | null
  maximumPrice?: number | null
  currency?: string | null
}

async function getPublicDirectory() {
  try {
    const payload = await getPayloadClient()
    const [workshopResult, costResult, categoryResult, questionResult] = await Promise.all([
      payload.find({
        collection: 'workshops',
        overrideAccess: false,
        where: { active: { equals: true } },
        limit: 10,
        sort: 'name',
      }),
      payload.find({
        collection: 'service-costs',
        overrideAccess: false,
        where: { active: { equals: true } },
        limit: 5,
        sort: 'name',
      }),
      payload.find({
        collection: 'failure-categories',
        overrideAccess: false,
        where: { active: { equals: true } },
        limit: 30,
        sort: 'name',
      }),
      payload.find({
        collection: 'questions',
        overrideAccess: false,
        where: { active: { equals: true } },
        depth: 0,
        limit: 100,
        sort: 'order',
      }),
    ])

    return {
      workshops: workshopResult.docs as PublicWorkshop[],
      costs: costResult.docs as PublicCost[],
      categories: categoryResult.docs as PreviewCategory[],
      questions: questionResult.docs as PreviewQuestion[],
    }
  } catch {
    return { workshops: [], costs: [], categories: [], questions: [] }
  }
}

function formatPrice(value: number, currency = 'MXN') {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value)
}

export default async function HomePage() {
  const { workshops, costs, categories, questions } = await getPublicDirectory()

  return (
    <main className="overflow-hidden bg-white text-[#13213d]">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/60 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Brand />
          <nav className="hidden items-center gap-8 text-sm font-bold text-slate-600 md:flex">
            <a href="#inicio" className="text-[#1557ff]">
              Inicio
            </a>
            <a href="#como">Cómo funciona</a>
            <a href="#prueba">Prueba</a>
            <a href="#talleres">Talleres</a>
            <a href="#precios">Precios</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/iniciar-sesion"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-extrabold whitespace-nowrap text-[#071b55] sm:px-4 sm:py-3 sm:text-sm"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/registro"
              className="hidden rounded-xl bg-[#1557ff] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 sm:inline-flex"
            >
              Crear cuenta
            </Link>
          </div>
        </div>
      </header>

      <section id="inicio" className="relative bg-[#f4f8ff] pt-36 pb-20 lg:pt-44 lg:pb-28">
        <div className="absolute -top-40 right-[-10%] size-[600px] rounded-full bg-[#00e2bd]/10 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-extrabold text-[#1557ff] shadow-sm">
              <span className="size-2 rounded-full bg-[#00cfae]" /> Orientación vehicular paso a
              paso
            </span>
            <h1 className="mt-7 max-w-3xl text-5xl font-black leading-[.98] tracking-[-.055em] text-[#071b55] sm:text-6xl lg:text-7xl">
              Tu camino continúa con <span className="text-[#1557ff]">Nexora.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
              Identifica posibles causas mediante preguntas claras, recibe recomendaciones iniciales
              y encuentra talleres cercanos sin complicaciones.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a
                href="#prueba"
                className="rounded-2xl bg-[#1557ff] px-7 py-4 text-center font-extrabold text-white shadow-xl shadow-blue-600/25"
              >
                Probar sin iniciar sesión
              </a>
              <a
                href="#como"
                className="rounded-2xl border border-slate-200 bg-white px-7 py-4 text-center font-extrabold text-[#071b55] shadow-sm"
              >
                Ver cómo funciona
              </a>
            </div>
            <div className="mt-10 flex flex-wrap gap-5 text-sm font-bold text-slate-500">
              <span>Sin conocimientos de mecánica</span>
              <span>Datos protegidos</span>
              <span>Disponible 24/7</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute inset-8 rounded-full bg-[#1557ff]/12 blur-3xl" />
            <div className="relative rounded-[36px] border border-white/80 bg-white p-5 shadow-2xl shadow-blue-950/15">
              <div className="rounded-[28px] bg-[#071b55] p-7 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold">
                    Consulta guiada
                  </span>
                  <span className="text-sm text-blue-100">Paso 2 de 4</span>
                </div>
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/15">
                  <div className="h-full w-1/2 rounded-full bg-[#00e2bd]" />
                </div>
                <h2 className="mt-9 text-2xl font-black">
                  ¿Escuchas un clic al intentar encenderlo?
                </h2>
                <div className="mt-6 grid gap-3">
                  {['Sí, escucho un clic', 'No escucho nada', 'No estoy seguro'].map(
                    (option, index) => (
                      <div
                        key={option}
                        className={`rounded-2xl border p-4 font-bold ${index === 0 ? 'border-[#00e2bd] bg-[#00e2bd]/10 text-[#62ffe5]' : 'border-white/15 bg-white/5 text-blue-50'}`}
                      >
                        {option}
                      </div>
                    ),
                  )}
                </div>
              </div>
              <div className="absolute -right-5 -bottom-7 flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl">
                <span className="grid size-11 place-items-center rounded-xl bg-[#00e2bd]/15 text-xl">
                  ✓
                </span>
                <div>
                  <b className="block text-sm text-[#071b55]">3 talleres cerca</b>
                  <span className="text-xs text-slate-500">A menos de 5 km</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="como" className="py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-black uppercase tracking-[.2em] text-[#1557ff]">
              Así de sencillo
            </p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-[#071b55]">
              Orientación clara en tres pasos
            </h2>
            <p className="mt-4 text-slate-500">
              No necesitas saber de mecánica. Nexora te acompaña con lenguaje simple.
            </p>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              [
                '01',
                'Cuéntanos sobre tu vehículo',
                'Indica el tipo, la marca, el modelo y el año para personalizar la orientación.',
              ],
              ['02', 'Responde unas preguntas', 'Selecciona lo que observas en un flujo guiado.'],
              ['03', 'Encuentra ayuda cercana', 'Consulta recomendaciones y talleres en el mapa.'],
            ].map(([n, t, d]) => (
              <article
                key={n}
                className="group rounded-[28px] border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <span className="text-5xl font-black text-[#1557ff]/15">{n}</span>
                <h3 className="mt-6 text-xl font-black text-[#071b55]">{t}</h3>
                <p className="mt-3 leading-7 text-slate-500">{d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="prueba" className="bg-[#f4f8ff] py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-black uppercase tracking-[.2em] text-[#1557ff]">
              Pruébalo ahora
            </p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-[#071b55]">
              Haz una consulta de muestra.
            </h2>
            <p className="mt-4 leading-7 text-slate-500">
              Responde un flujo breve sin registrarte. Al final podrás iniciar sesión para conocer
              la posible orientación.
            </p>
          </div>
          <GuidedConsultationPreview categories={categories} questions={questions} />
        </div>
      </section>

      <section id="servicios" className="bg-[#071b55] py-24 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
          <div>
            <p className="text-sm font-black uppercase tracking-[.2em] text-[#42f2d4]">
              Todo en un lugar
            </p>
            <h2 className="mt-4 text-4xl font-black tracking-tight">
              Más confianza en cada trayecto.
            </h2>
            <p className="mt-5 leading-8 text-blue-100/70">
              Herramientas diseñadas para ayudarte a tomar decisiones informadas sin presentar
              resultados como diagnósticos definitivos.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              'Orientación predefinida',
              'Mapa de talleres cercanos',
              'Catálogo de costos',
              'Ayuda en carretera',
            ].map((x, i) => (
              <div key={x} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <span className="mb-5 grid size-10 place-items-center rounded-xl bg-[#1557ff] font-black">
                  {i + 1}
                </span>
                <h3 className="font-extrabold">{x}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="talleres" className="bg-[#f4f8ff] py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-black uppercase tracking-[.2em] text-[#1557ff]">
                Ayuda cerca de ti
              </p>
              <h2 className="mt-3 text-4xl font-black tracking-tight text-[#071b55]">
                Conoce talleres antes de crear tu cuenta.
              </h2>
              <p className="mt-4 leading-7 text-slate-500">
                Prueba el mapa real de Cancún sin iniciar sesión. Selecciona un taller para ubicarlo
                y destacarlo en el mapa.
              </p>
            </div>
            <Link
              href="/registro"
              className="w-fit rounded-2xl bg-[#071b55] px-6 py-4 font-extrabold text-white"
            >
              Me gustó la prueba · Crear cuenta
            </Link>
          </div>
          {workshops.length ? (
            <PublicWorkshopMap workshops={workshops} />
          ) : (
            <div className="rounded-[32px] border border-dashed border-slate-300 bg-white p-12 text-center">
              <h3 className="text-xl font-black text-[#071b55]">Directorio en actualización</h3>
              <p className="mt-2 text-slate-500">
                Los talleres aparecerán aquí cuando estén disponibles.
              </p>
            </div>
          )}
        </div>
      </section>

      <section id="precios" className="py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-black uppercase tracking-[.2em] text-[#1557ff]">
              Catálogo de referencia
            </p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-[#071b55]">
              Precios claros para orientarte.
            </h2>
            <p className="mt-4 text-slate-500">
              Consulta rangos aproximados antes de contactar un taller. El costo final depende del
              vehículo y la revisión profesional.
            </p>
          </div>
          {costs.length ? (
            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {costs.map((cost, index) => (
                <article
                  key={cost.id}
                  className={`rounded-[28px] border p-6 ${index === 0 ? 'border-[#1557ff] bg-[#edf3ff]' : 'border-slate-200 bg-white'} shadow-sm`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid size-11 place-items-center rounded-xl bg-[#1557ff] font-black text-white">
                      $
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-500">
                      Referencia
                    </span>
                  </div>
                  <h3 className="mt-6 text-xl font-black text-[#071b55]">{cost.name}</h3>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                    {cost.description}
                  </p>
                  <div className="mt-6 border-t border-slate-200 pt-5">
                    {cost.minimumPrice != null && cost.maximumPrice != null ? (
                      <p className="text-2xl font-black text-[#071b55]">
                        {formatPrice(cost.minimumPrice, cost.currency || 'MXN')}
                        <span className="mx-2 text-base text-slate-400">–</span>
                        {formatPrice(cost.maximumPrice, cost.currency || 'MXN')}
                      </p>
                    ) : (
                      <p className="font-bold text-slate-400">Precio por confirmar</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-[28px] border border-dashed border-slate-300 p-10 text-center text-slate-500">
              El catálogo de precios está en actualización.
            </div>
          )}
          <p className="mt-6 text-center text-xs font-bold text-slate-400">
            Rangos ficticios de referencia administrados desde NEXORA.
          </p>
        </div>
      </section>

      <section className="bg-[#071b55] py-24 text-center text-white">
        <Image
          src="/nexora-logo.png"
          alt="Nexora"
          width={130}
          height={130}
          className="mx-auto h-28 w-28 object-contain object-top"
          unoptimized
        />
        <h2 className="mx-auto mt-4 max-w-2xl text-4xl font-black tracking-tight">
          Guarda tus vehículos y consultas.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-blue-100/70">
          Crea una cuenta para conservar tu historial y acceder a toda la orientación de NEXORA.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 px-5 sm:flex-row">
          <Link
            href="/registro"
            className="rounded-2xl bg-[#1557ff] px-8 py-4 font-extrabold text-white"
          >
            Crear mi cuenta
          </Link>
          <Link
            href="/iniciar-sesion"
            className="rounded-2xl border border-white/20 bg-white/10 px-8 py-4 font-extrabold text-white"
          >
            Ya tengo cuenta · Iniciar sesión
          </Link>
        </div>
      </section>
      <footer className="border-t border-slate-200 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 text-sm text-slate-500 md:flex-row lg:px-8">
          <Brand compact />
          <p>© 2026 Nexora. Prototipo con datos ficticios.</p>
          <div className="flex gap-5">
            <Link href="/contacto">Contacto</Link>
            <Link href="/privacidad">Privacidad</Link>
            <Link href="/terminos">Términos</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
