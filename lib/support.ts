// Datos de contacto y preguntas frecuentes de "Ayuda y soporte".
// Cambia aquí los textos: la interfaz se actualiza sola.

// Correo de soporte (el que aparece en el diseño de Figma).
export const SUPPORT_EMAIL = 't360.arg@gmail.com'
// Déjalo en '' para ocultar el texto debajo del correo.
export const SUPPORT_EMAIL_NOTE = 'Respuesta en 24 h'

// Solo dígitos, con código de país y sin "+", espacios ni guiones.
// En Argentina el formato de WhatsApp es 54 + 9 + código de área + número,
// sin el 0 ni el 15. Ejemplo: '5491112345678'.
// Mientras esté vacío, la tarjeta de WhatsApp no se muestra.
export const SUPPORT_WHATSAPP = '5491168318568'
// Cómo se muestra el número en pantalla. Ejemplo: '+54 9 11 1234-5678'.
// Si lo dejas vacío, se muestra '+' seguido de los dígitos.
export const SUPPORT_WHATSAPP_DISPLAY = '+54 9 11 6831-8568'
export const SUPPORT_WHATSAPP_NOTE = 'Respuesta en minutos'

export interface Faq {
  id: string
  pregunta: string
  respuesta: string
}

export const FAQS: Faq[] = [
  {
    id: 'cargar-produccion',
    pregunta: '¿Cómo cargo la producción diaria?',
    respuesta:
      'Ingresá a Producción, elegí la fecha y completá los litros de cada ordeñe. Los datos se suman automáticamente al tablero.',
  },
  {
    id: 'agregar-razas',
    pregunta: '¿Cómo agrego razas a una categoría del rodeo?',
    respuesta:
      'Andá a Configuración, abrí el Catálogo y entrá al inventario de rodeos. Desde el registro de altas elegí el rodeo de destino, indicá la raza y la cantidad de vacas, y guardá.',
  },
  {
    id: 'alertas',
    pregunta: '¿Qué significan las alertas?',
    respuesta:
      'Son avisos de TamboEngine, que analiza tu producción en busca de desvíos y situaciones a revisar, por ejemplo una anomalía de temperatura en el tanque. Desde cada alerta podés ver el detalle o ir al lote relacionado. Para que empiece a analizar, primero tenés que cargar datos.',
  },
  {
    id: 'precio-litro',
    pregunta: '¿Cómo actualizo el precio por litro?',
    respuesta:
      'El precio de mercado por litro se actualiza solo: se toma del precio nacional publicado por el MAGyP y se renueva una vez por mes, así que no tenés que cargarlo a mano.',
  },
  {
    id: 'usar-celular',
    pregunta: '¿Puedo usar Tambo360 desde el celular?',
    respuesta:
      'Sí. Tambo360 funciona desde el navegador de tu celular o tablet, sin instalar nada: ingresá con tu usuario y contraseña, igual que en la computadora.',
  },
]

export const buildMailtoLink = (email: string, subject: string, body: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

export const buildWhatsappLink = (phone: string, message: string) =>
  `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
