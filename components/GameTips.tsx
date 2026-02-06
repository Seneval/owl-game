'use client'

import { useState, useEffect } from 'react'

const TIPS = [
  'Poner alarmas no es ilegal, pero es mal visto.',
  'Tomar cafe para mantenerse despierto es tru owl behaviour.',
  'El que se duerme, pierde. Literalmente.',
  'Un owl a las 6:59 AM es arte. Un owl a las 7:00 AM es tragedia.',
  'Las cartas ocultas se revelan a las 7AM. Planea tu venganza.',
  'Puedes owlear multiples veces. Solo cuenta el ultimo.',
  'Sabotaje es la carta mas toxica. Usala con sabiduria.',
  'El Escudo bloquea UNA carta. Elige bien cuando jugarlo.',
  'Blackout es ideal si quieres owlear tarde sin que sepan.',
  'Doble o Nada: high risk, high reward.',
  'Si alguien te pone Insomnio, owlea antes de las 3AM o pierdes.',
  'El Espejo refleja cartas ocultas. Karma instantaneo.',
  'Nadie ha ganado durmiendo temprano. Think about it.',
  'Cambiazo puede arruinar amistades. O salvarlas.',
  'Eclipse anula TODAS las ocultas de los demas. Nuclear option.',
  'Nido protege tu owl. Duerme tranquilo.',
  'La Lechuza es +1 punto silencioso. Solo si ganas.',
  'El Buho Fantasma roba puntos. Perder nunca fue tan divertido.',
  'Desvelo premia a los que owlean entre 4-6AM. Madrugadores unite.',
  'Recuerda: esto es un juego. Pero ganar se siente bien.',
]

export default function GameTips() {
  const [tipIndex, setTipIndex] = useState(0)

  useEffect(() => {
    setTipIndex(Math.floor(Math.random() * TIPS.length))
    const interval = setInterval(() => {
      setTipIndex(prev => (prev + 1) % TIPS.length)
    }, 12000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="px-2 py-1.5 text-center">
      <p className="text-[11px] text-slate-400 italic leading-relaxed">
        {TIPS[tipIndex]}
      </p>
    </div>
  )
}
