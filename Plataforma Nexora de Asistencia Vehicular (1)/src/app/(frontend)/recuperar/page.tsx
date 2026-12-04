'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Brand } from '@/components/Brand'

export default function RecoveryPage() {
  const [sent, setSent] = useState(false)

  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f7fb] p-5">
      <section className="w-full max-w-lg rounded-[28px] border border-slate-200 bg-white p-7 shadow-xl shadow-slate-900/5 md:p-10">
        <Brand />
        {sent ? (
          <div className="mt-10 text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-emerald-100 text-2xl font-black text-emerald-700">✓</span>
            <h1 className="mt-6 text-3xl font-black tracking-tight text-[#071b55]">Revisa tu correo</h1>
            <p className="mt-3 leading-7 text-slate-500">Si la cuenta existe, enviaremos instrucciones de recuperación al correo proporcionado.</p>
            <Link href="/iniciar-sesion" className="mt-7 inline-block rounded-xl bg-[#1557ff] px-6 py-3 font-extrabold text-white">Volver a iniciar sesión</Link>
          </div>
        ) : (
          <form onSubmit={(event) => { event.preventDefault(); setSent(true) }} className="mt-10">
            <p className="text-xs font-black uppercase tracking-[.18em] text-[#1557ff]">Recuperación de acceso</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-[#071b55]">Restablece tu contraseña</h1>
            <p className="mt-3 leading-7 text-slate-500">Escribe el correo asociado a tu cuenta. Por seguridad, no confirmaremos si está registrado.</p>
            <label className="mt-7 grid gap-2 text-sm font-bold">Correo electrónico<input required type="email" placeholder="alex@ejemplo.com" className="h-12 rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-[#1557ff]" /></label>
            <button className="mt-5 w-full rounded-xl bg-[#1557ff] py-4 font-extrabold text-white">Enviar instrucciones</button>
            <Link href="/iniciar-sesion" className="mt-5 block text-center text-sm font-bold text-slate-500">← Volver</Link>
          </form>
        )}
      </section>
    </main>
  )
}
