// Términos y Condiciones que se muestran en el registro.
// Texto literal del borrador para revisión legal: los [corchetes] son datos
// pendientes de completar o confirmar antes de publicar.

export interface TermsText {
  // Comienzo destacado en negrita (número de cláusula, título o término).
  lead?: string
  text: string
}

export interface TermsBlock {
  type: 'paragraph' | 'list'
  items: TermsText[]
}

export interface TermsSection {
  title: string
  blocks: TermsBlock[]
}

export const TERMS_TITLE = 'Términos y Condiciones de Uso de Tambo360'

// export const TERMS_NOTICE: string[] = [
//   'BORRADOR para revisión legal. No publicar sin validación de un abogado matriculado.',
//   'Los textos entre [corchetes] son datos a completar o decisiones a confirmar.',
//   'Última actualización: [fecha] · Versión [1.0]',
// ]

export const TERMS_SECTIONS: TermsSection[] = [
  {
    title: 'En pocas palabras',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            text: 'Este resumen es una guía de lectura. Lo que rige es el texto completo de los Términos.',
          },
        ],
      },
      {
        type: 'list',
        items: [
          {
            lead: 'Tus datos son tuyos.',
            text: 'Lo que cargás de tu tambo (producción, rodeo, gastos, inventario) es tuyo. No lo vendemos ni lo usamos para publicidad.',
          },
          {
            lead: 'La IA solo mira y avisa.',
            text: 'Tambo360 usa inteligencia artificial para revisar la situación de tu tambo y avisarte si detecta algo fuera de lo normal en la producción o en los costos. Si no detecta nada, no hace nada. No predice resultados ni te dice qué decisiones tomar.',
          },
          {
            lead: 'Vos decidís.',
            text: 'Las alertas son informativas. No reemplazan a tu veterinario, a tu contador ni a tu criterio.',
          },
          {
            lead: 'Si dejás de usar la app, no perdés tus datos de golpe.',
            text: 'Tu cuenta pasa a "hibernación" y podés recuperar todo si volvés dentro de los 3 meses. Pasado ese plazo, los datos se borran.',
          },
          {
            lead: 'Podés irte cuando quieras',
            text: 'y pedirnos por correo que borremos tus datos o que te informemos cuáles tenemos.',
          },
          {
            lead: 'Tenés derechos sobre tus datos personales',
            text: '(acceder, corregir, borrar, retirar tu consentimiento). Están explicados en la Política de Privacidad.',
          },
        ],
      },
    ],
  },
  {
    title: '1. Quiénes somos y cómo aceptás estos Términos',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '1.1.',
            text: 'Estos Términos regulan el uso de Tambo360, una plataforma web y de aplicación para el registro y control de la actividad de tambos, ofrecida por Lorena Paola Sartori (DNI 34.701.847), responsable del proyecto Tambo360 durante su etapa MVP, con domicilio en Villa Giardino, provincia de Córdoba, Argentina, correo t360.arg@gmail.com (en adelante, "Tambo360", "nosotros").',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '1.2.',
            text: 'Para registrarte y usar la plataforma tenés que aceptar estos Términos tildando la casilla correspondiente [CONFIRMAR que el registro incluye esa casilla]. Guardamos la fecha y la versión de los Términos que aceptaste. Si no estás de acuerdo, no uses la plataforma.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '1.3.',
            text: 'Tenés que ser mayor de 18 años. Si te registrás en nombre de una sociedad, cooperativa u otra entidad, declarás que tenés facultades suficientes para obligarla.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '1.4.',
            text: 'El tratamiento de tus datos personales se rige por la Política de Privacidad, que es un documento separado. Aceptar estos Términos no implica dar consentimiento a usos de datos que la Política de Privacidad o la plataforma te pidan aceptar por separado.',
          },
        ],
      },
    ],
  },
  {
    title: '2. Definiciones',
    blocks: [
      {
        type: 'list',
        items: [
          {
            lead: 'Plataforma:',
            text: 'la aplicación y el sitio web de Tambo360.',
          },
          {
            lead: 'Usuario:',
            text: 'la persona humana o jurídica titular de una cuenta.',
          },
          {
            lead: 'Tambo:',
            text: 'el establecimiento productivo que el Usuario registra en la Plataforma.',
          },
          {
            lead: 'Datos del Tambo:',
            text: 'la información que el Usuario carga o que se genera sobre su Tambo: producción y litros, leche descartada y mermas, gastos y costos, rodeo, altas y bajas de animales, inventario, y los datos de configuración del establecimiento: provincia y localidad, cantidad de ordeñes por día, tipo de ordeñe, litros promedio por día, destino del producto, días en leche (DEL) promedio, precio de venta por litro, cantidad de animales por categoría de rodeo (alto, bajo y en seca), razas y, de forma opcional, el precio de la ración por vaca de cada categoría.',
          },
          {
            lead: 'Datos de Cuenta:',
            text: 'nombre, correo electrónico, número de contacto y credenciales del Usuario.',
          },
          {
            lead: 'Alerta:',
            text: 'aviso que la Plataforma muestra o envía al Usuario cuando detecta una posible anomalía.',
          },
          {
            lead: 'Colaboradores:',
            text: 'personas a las que el Usuario dé acceso a su cuenta, algo que en esta versión no está permitido.',
          },
          {
            lead: 'Cuenta Hibernada:',
            text: 'cuenta inactiva cuyos datos se conservan temporalmente, según la sección 9.',
          },
        ],
      },
    ],
  },
  {
    title: '3. Qué ofrece Tambo360',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '3.1.',
            text: 'Tambo360 permite, según el plan o fase en que estés:',
          },
        ],
      },
      {
        type: 'list',
        items: [
          { text: 'registrar el ordeñe, la producción y los litros;' },
          { text: 'registrar leche descartada y mermas;' },
          {
            text: 'gestionar el rodeo, con altas, bajas e inventario de animales;',
          },
          { text: 'ordenar gastos y costos;' },
          { text: 'ver un tablero con esa información;' },
          { text: 'recibir Alertas de posibles anomalías (sección 5).' },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '3.2.',
            text: 'Podemos agregar, modificar o retirar funciones. Si el cambio afecta de manera sustancial el servicio que contrataste, te avisaremos conforme a la sección 16.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '3.3.',
            text: 'La Plataforma es un producto en etapa MVP (versión inicial): puede tener errores, cambios frecuentes y funciones incompletas o en prueba. Al usarla aceptás esa condición.',
          },
        ],
      },
    ],
  },
  {
    title: '4. Naturaleza del servicio: es una herramienta de registro y aviso',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '4.1.',
            text: 'Tambo360 es un software de registro y de ayuda a la gestión. No es un servicio de asesoramiento veterinario, zootécnico, agronómico, contable, financiero ni legal.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '4.2.',
            text: 'Tambo360 no diagnostica animales, no indica tratamientos, no recomienda decisiones de manejo, de compra o de venta, y no sustituye el criterio de un veterinario ni de otro profesional.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '4.3.',
            text: 'Los reportes, tableros y Alertas reflejan únicamente la información registrada. No garantizamos resultados productivos, reproductivos ni económicos.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '4.4.',
            text: 'Los registros de la Plataforma son anotaciones operativas. No reemplazan libros, documentación, guías, declaraciones ni obligaciones frente a SENASA, ARCA, autoridades provinciales u otros organismos.',
          },
        ],
      },
    ],
  },
  {
    title:
      '5. Alertas con inteligencia artificial: cómo funcionan y qué límites tienen',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '5.1. Qué hace.',
            text: 'Tambo360 arma un contexto de tu Tambo con los Datos del Tambo (por ejemplo, tamaño, cantidad de animales, producción registrada, mermas, costos, precio de venta del litro, movimientos de animales y condiciones climáticas de la zona, que obtenemos de un servicio externo de datos climáticos a partir de la provincia y la localidad que informás (a ese servicio solo se le envían la provincia y la localidad) [CONFIRMAR nombre del servicio y que no se recoja la ubicación GPS del dispositivo]). Con ese contexto, el sistema revisa la situación y, si detecta una posible anomalía en la producción o en los costos, te muestra una Alerta dentro de la aplicación. Si no detecta nada, no se realiza ninguna acción ni se envía ningún aviso. La IA empieza a recibir información cuando registrás 15 lotes: con ellos calcula un promedio de tu Tambo y, a partir de ahí, te avisa si los nuevos registros quedan por debajo de ese promedio.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '5.2. Cómo está construido.',
            text: 'Los cálculos y comparaciones principales los realiza el propio sistema (backend de la Plataforma). La inteligencia artificial interviene únicamente para revisar esa situación y evaluar si hay algo anormal que merezca avisarte. Solo se envían a la inteligencia artificial los lotes de datos que vos marcás como completos al usar la app. [CONFIRMAR con el equipo técnico que esta descripción es exacta.]',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '5.3. Qué no hace.',
            text: 'La inteligencia artificial de Tambo360 no predice resultados futuros, no te recomienda qué decisión tomar y no ejecuta acciones por su cuenta sobre tus animales, tus gastos o tu cuenta. Las decisiones siempre son tuyas. Tambo360 no entrena modelos de inteligencia artificial con tus datos: usa un modelo de lenguaje de terceros solo para leer la información y redactar la Alerta.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '5.4. Límites.',
            text: 'Una Alerta es una señal, no una conclusión. Puede haber:',
          },
        ],
      },
      {
        type: 'list',
        items: [
          {
            lead: 'falsos positivos:',
            text: 'avisos de anomalías que en realidad no lo son;',
          },
          {
            lead: 'falsos negativos:',
            text: 'anomalías reales que el sistema no detecte, detecte tarde o no avise.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            text: 'La calidad de las Alertas depende de que los datos cargados sean completos, correctos y estén al día. No debés usar las Alertas como único elemento para decisiones que puedan afectar la salud de los animales o la economía de tu Tambo. Ante cualquier duda, consultá a un profesional.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '5.5. Qué datos usa la IA y quién la provee.',
            text: 'Para generar Alertas se procesan únicamente los datos del Tambo del Usuario al que va dirigida la Alerta. Los datos de un Usuario no se usan para generar Alertas de otro. El procesamiento se realiza con un backend y una base de datos propios y con el modelo de inteligencia artificial Gemini, de Google, al que se envían los datos de los lotes que el Usuario marca como completos. Durante el MVP usamos el acceso gratuito de Gemini y, cuando empecemos a cobrar, pasaremos a otro servicio y actualizaremos estos Términos. Con el acceso gratuito, Google puede usar los datos que recibe para mejorar sus productos y servicios, y personas de Google pueden revisarlos. Por eso al modelo no se le envían tus datos de contacto (nombre, correo, teléfono), ni el nombre de tu tambo, ni identificadores internos de tu cuenta. Según lo que haga falta para cada análisis, el modelo puede recibir información sobre cómo es tu tambo: mermas del mes y sus promedios; producción del mes, promedios productivos y lotes específicos; gastos del mes, con sus categorías; precio de venta del litro; movimientos de animales (ingresos por compra o nacimiento y egresos por venta, descarte o muerte), que en la aplicación solo actualizan la cantidad de animales y no incluyen dinero ni datos de otras personas; información de los animales (producción, promedios y raza); y la ubicación del tambo (provincia y localidad), que se usa para calcular el índice de estrés calórico (ITH). Esa información es reservada y la tratamos con cuidado. Al aceptar estos Términos aceptás que se envíen a Gemini los datos descriptos en esta sección. [CONFIRMAR e indicar: si el procesamiento de IA lo hace un proveedor externo, su nombre, el país donde procesa los datos y si ese proveedor puede o no usar los datos para entrenar sus propios modelos. Debe coincidir con la Política de Privacidad.]',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '5.6. Cuentas hibernadas.',
            text: 'Mientras una cuenta esté hibernada, no se generan Alertas ni se procesan sus datos con inteligencia artificial, porque solo se envían a la inteligencia artificial los lotes que el Usuario marca como completos al usar la app. [CONFIRMAR]',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '5.7. [OPCIONAL, solo si el equipo decide mantenerlo] Mejora del servicio con datos disociados.',
            text: 'Si lo aceptás de forma expresa y separada, podremos usar información de tu Tambo, previamente disociada de manera que no pueda asociarse a vos ni a tu establecimiento, para mejorar la Plataforma y sus sistemas de detección. Es voluntario: no aceptarlo no limita tu acceso al servicio, y podés retirar tu consentimiento en cualquier momento, sin efecto retroactivo sobre datos ya disociados e incorporados de forma irreversible.',
          },
        ],
      },
    ],
  },
  {
    title: '6. Registro y cuenta',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '6.1.',
            text: 'Debés darnos información veraz y mantenerla actualizada: nombre, contacto y datos de tu Tambo. Podemos suspender o cancelar cuentas con información falsa.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '6.2.',
            text: 'Sos responsable de la confidencialidad de tus credenciales y de lo que ocurra en tu cuenta. Avisanos de inmediato si sospechás un uso no autorizado.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '6.3. Cuenta personal.',
            text: 'En esta versión la cuenta es de uso personal: solo la puede usar el Usuario registrado y no puede estar abierta al mismo tiempo en otro dispositivo. No compartas tus credenciales: si otra persona usa tu cuenta, sos responsable de lo que haga.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '6.4.',
            text: 'Cada cuenta corresponde a un Usuario. No podés venderla ni cederla sin nuestro consentimiento.',
          },
        ],
      },
    ],
  },
  {
    title: '7. Reglas de uso',
    blocks: [
      { type: 'paragraph', items: [{ text: 'Te comprometés a:' }] },
      {
        type: 'list',
        items: [
          {
            text: 'usar la Plataforma solo para gestionar tu actividad lechera y conforme a la ley;',
          },
          {
            text: 'no intentar acceder a datos de otros Usuarios ni a funciones restringidas;',
          },
          {
            text: 'no hacer ingeniería inversa, descompilar ni extraer el código de la Plataforma;',
          },
          {
            text: 'no usar bots, scraping ni mecanismos automatizados no autorizados;',
          },
          {
            text: 'no introducir virus ni interferir con el funcionamiento o la seguridad del servicio;',
          },
          {
            text: 'no cargar datos de otras personas sin tener derecho a hacerlo (ver 8.5);',
          },
          {
            text: 'no usar la Plataforma para engañar a terceros, por ejemplo con registros falsos.',
          },
        ],
      },
    ],
  },
  {
    title: '8. Tus datos: titularidad, licencia y límites de uso',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '8.1. Titularidad.',
            text: 'Los Datos del Tambo son tuyos. Tambo360 no adquiere su propiedad.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '8.2. Licencia para prestar el servicio.',
            text: 'Nos das una licencia limitada, no exclusiva y revocable para alojar, procesar y mostrar los Datos del Tambo con las siguientes finalidades: (i) prestarte el servicio; (ii) generar tus Alertas, incluso mediante inteligencia artificial; (iii) darte soporte; (iv) mantener la seguridad de la Plataforma; y (v) cumplir obligaciones legales. La licencia termina cuando tus datos se eliminan.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '8.3. Lo que no hacemos.',
            text: 'No vendemos ni alquilamos tus datos. No los usamos para publicidad. No los compartimos con otros Usuarios. Solo los compartimos con proveedores que necesitamos para operar (actualmente: Render para el servidor, Neon para la base de datos y Google para el modelo de inteligencia artificial) [CONFIRMAR región de los servidores de Render y Neon], bajo las condiciones de cada proveedor (en esta versión, el uso de datos por parte de Google se explica en la sección 5.5), o cuando una autoridad competente nos lo exija conforme a la ley.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '8.4. Confidencialidad.',
            text: 'Tratamos la información de tu Tambo como confidencial, incluidos los datos comerciales como el precio de venta y el destino de tu producción. Nuestro personal solo accede a ella cuando es necesario para soporte, mantenimiento, seguridad o cumplimiento legal.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '8.5. Datos de otras personas.',
            text: 'En esta versión no se cargan datos de otras personas: los sueldos se registran solo como un costo general en la categoría de personal. No cargues nombres, datos de contacto ni otros datos de empleados o terceros. Si lo hacés sin tener derecho a hacerlo, esa responsabilidad es tuya.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '8.6. Copia de tus datos.',
            text: 'En esta versión no hay una función para exportar tus datos desde la aplicación. Si querés saber qué datos tuyos tenemos, pedinos la información escribiendo a t360.arg@gmail.com y te la entregamos dentro de los 10 días corridos de recibido el pedido.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '8.7. Datos personales.',
            text: 'Sobre tus datos personales tenés derecho de acceso, rectificación, actualización y supresión, y podés retirar tu consentimiento. Los detalles y el modo de ejercerlos están en la Política de Privacidad. La Agencia de Acceso a la Información Pública es el órgano de control de la Ley 25.326 y atiende denuncias y reclamos de quienes consideren afectados sus derechos.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '8.8. Cambios.',
            text: 'Si en el futuro quisiéramos usar tus datos para una finalidad distinta de las de 8.2, te lo informaremos y, cuando la ley lo requiera, te pediremos un consentimiento nuevo y expreso. Seguir usando la Plataforma no se considerará consentimiento para esos nuevos usos.',
          },
        ],
      },
    ],
  },
  {
    title:
      '9. Ciclo de vida de tu cuenta: actividad, hibernación y eliminación',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '9.1. Cuenta activa.',
            text: 'Mientras uses la Plataforma, tus datos se conservan y se procesan según estos Términos.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '9.2. Hibernación.',
            text: 'Tu cuenta pasa a ser una Cuenta Hibernada cuando dejás de cargar registros. Los 3 meses se cuentan desde tu última carga de datos y, en esta versión, no se pueden extender. Durante la hibernación:',
          },
        ],
      },
      {
        type: 'list',
        items: [
          {
            text: 'tus datos se conservan, pero no se generan Alertas ni se procesan con inteligencia artificial;',
          },
          {
            text: 'no se te cobra, salvo que corresponda un plan que hayas contratado;',
          },
          {
            text: 'podemos enviarte avisos sobre el estado de tu cuenta y la eliminación de tus datos.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '9.3. Recuperación.',
            text: 'Si volvés a usar la Plataforma dentro de los 3 meses posteriores a tu última carga de datos, tu cuenta se reactiva y recuperás tus datos registrados. [CONFIRMAR si la reactivación depende de elegir un plan al terminar el piloto.]',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '9.4. Eliminación.',
            text: 'Si no reactivás tu cuenta dentro de esos 3 meses, eliminamos de forma definitiva los Datos del Tambo y los Datos de Cuenta. Después de eso no podemos recuperarlos. Las copias de seguridad que los contengan se eliminan en el siguiente ciclo de rotación, que no excede [30] días. [CONFIRMAR con el equipo técnico.]',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '9.5. Avisos previos.',
            text: 'Antes de eliminar tus datos te avisaremos por el correo electrónico con el que te registraste, 15 días antes de la fecha de eliminación. Es tu responsabilidad mantener actualizados tus datos de contacto.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '9.6. Datos que debemos conservar.',
            text: 'Una vez eliminados, no conservamos tus datos. Solo podríamos conservar lo que una norma o una orden de autoridad competente nos obligue a guardar, y únicamente por el tiempo que corresponda y con acceso restringido.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '9.7. Baja voluntaria y eliminación inmediata.',
            text: 'En esta versión de la Plataforma no hay una opción de baja dentro de la aplicación. Tu cuenta se elimina automáticamente cuando pasan 3 meses sin que la uses, como se explica arriba. Si querés que eliminemos tus datos antes, pedilo escribiendo a t360.arg@gmail.com: lo procesamos dentro de los 5 días hábiles de recibido el pedido y en ese caso no habrá período de hibernación.',
          },
        ],
      },
    ],
  },
  {
    title: '10. Piloto, planes y pagos',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '10.1. Piloto gratuito.',
            text: 'Tambo360 ofrece un piloto gratuito de 3 meses, que comienza con el lanzamiento de la Plataforma [CONFIRMAR fecha: prevista para noviembre de 2026]. Al terminar el piloto te mostraremos la oferta disponible para seguir usando la Plataforma. [CONFIRMAR qué pasa con las cuentas que no elijan un plan al terminar el piloto.] Los términos de pago se incorporarán a estos Términos cuando empecemos a cobrar.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '10.2. Planes pagos.',
            text: 'Por ahora Tambo360 no cobra por el uso de la Plataforma. Si más adelante ofrecemos planes pagos, te informaremos precios y condiciones con anticipación y no se te cobrará nada sin tu aceptación expresa. Las condiciones que veas al contratar son las que rigen esa contratación.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '10.3. Cambios de precio.',
            text: 'Te avisaremos con al menos [30] días de anticipación. Si no estás de acuerdo, podés darte de baja antes de que empiece a regir el nuevo precio, y el cambio no afecta el período ya pagado.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '10.4. Falta de pago.',
            text: 'Si un plan pago no se abona, podremos limitar o suspender funciones y, de continuar la falta de pago, pasar la cuenta a hibernación según la sección 9.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '10.5. Arrepentimiento.',
            text: 'Cuando corresponda por la normativa de defensa del consumidor, podés revocar la contratación dentro de los 10 días corridos desde que contrataste, usando el botón de arrepentimiento visible en la Plataforma. Esta facultad no aplica cuando la ley la excluye, por ejemplo si contratás con fines de integración productiva.',
          },
        ],
      },
    ],
  },
  {
    title: '11. Disponibilidad, soporte y respaldos',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '11.1.',
            text: 'La Plataforma se ofrece según disponibilidad. Hacemos esfuerzos razonables para que funcione de manera continua, pero no garantizamos un servicio ininterrumpido ni libre de errores. Puede haber mantenimientos, fallas de conectividad, caídas del servicio y demoras o pérdidas en el envío de Alertas.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '11.2.',
            text: 'Hacemos copias de seguridad como medida técnica, pero no garantizamos poder recuperar cada registro. Te recomendamos conservar tus propios respaldos de la información importante.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '11.3.',
            text: 'Para consultas y reclamos podés escribirnos a t360.arg@gmail.com o por WhatsApp al +54 9 11 6831-8568, que está disponible las 24 horas (la respuesta puede no ser inmediata).',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '11.4.',
            text: 'Algunas funciones dependen de terceros (alojamiento, mensajería, datos climáticos, proveedores de inteligencia artificial). Si un tercero falla, la función puede verse afectada. No controlamos esos servicios.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '11.5.',
            text: 'No respondemos por demoras o fallas causadas por casos fortuitos o fuerza mayor.',
          },
        ],
      },
    ],
  },
  {
    title: '12. Limitación de responsabilidad',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '12.1.',
            text: 'En la máxima medida permitida por la ley, Tambo360 no responde por:',
          },
        ],
      },
      {
        type: 'list',
        items: [
          { text: 'la pérdida, muerte, enfermedad o deterioro de animales;' },
          {
            text: 'las decisiones productivas, comerciales, sanitarias o financieras que tomes o tomen tus Colaboradores;',
          },
          {
            text: 'variaciones en producción, preñez, calidad de la leche, costos u otros indicadores;',
          },
          {
            text: 'Alertas que no se emitan, se emitan tarde o resulten erróneas, dentro de los límites descritos en la sección 5;',
          },
          {
            text: 'errores, omisiones, duplicados o datos inexactos cargados por vos o tus Colaboradores;',
          },
          { text: 'fallas de proveedores o servicios de terceros.' },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '12.2.',
            text: 'En la máxima medida permitida por la ley, la responsabilidad total de Tambo360 frente a vos por cualquier causa relacionada con la Plataforma se limita al mayor de estos dos montos: (a) lo que hayas pagado por el servicio en los 12 meses anteriores al hecho que origina el reclamo, o (b) [monto fijo en pesos a definir]. Quedan excluidos, cuando la ley lo permita, el lucro cesante, la pérdida de producción y los daños indirectos.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '12.3.',
            text: 'Estos límites no se aplican a los daños causados por dolo o culpa grave de Tambo360, ni cuando una norma de orden público (incluidas las de defensa del consumidor) impida limitar la responsabilidad. Nada de lo dispuesto en estos Términos afecta los derechos que la ley te reconozca como consumidor o usuario, si te corresponden.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '12.4.',
            text: 'Mantenés indemne a Tambo360 frente a reclamos de terceros originados en el uso ilícito de la Plataforma por tu parte o por tus Colaboradores, o en datos de terceros que hayas cargado sin derecho a hacerlo.',
          },
        ],
      },
    ],
  },
  {
    title: '13. Propiedad intelectual',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '13.1.',
            text: 'El software, su arquitectura y código, los diseños, la marca Tambo360, los logos, los textos y demás elementos de la Plataforma son de Lorena Paola Sartori, responsable de Tambo360, o de sus licenciantes. El uso de la Plataforma no te transfiere ningún derecho sobre ellos.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '13.2.',
            text: 'Te damos una licencia personal, no exclusiva, intransferible y revocable para usar la Plataforma durante la vigencia de tu cuenta, según estos Términos.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '13.3.',
            text: 'Si nos enviás sugerencias o comentarios sobre la Plataforma, podemos usarlos para mejorarla sin obligación de compensarte. Esto no incluye tus Datos del Tambo, que se rigen por la sección 8.',
          },
        ],
      },
    ],
  },
  {
    title: '14. Suspensión y terminación por parte de Tambo360',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '14.1.',
            text: 'Podemos suspender o dar de baja tu cuenta si incumplís estos Términos, si usás la Plataforma de forma fraudulenta o que ponga en riesgo la seguridad del servicio, o si lo exige una autoridad.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '14.2.',
            text: 'Salvo urgencia o riesgo grave, te avisaremos antes y te daremos un plazo razonable para corregir el incumplimiento.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '14.3.',
            text: 'Si damos de baja tu cuenta, salvo que la baja se deba a un uso ilícito, podrás pedir una copia de tus datos según 8.6 dentro de los [30] días siguientes. Luego se aplica la sección 9.4.',
          },
        ],
      },
    ],
  },
  {
    title: '15. Comunicaciones',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            text: 'Te comunicaremos novedades relevantes del servicio por correo electrónico o mediante avisos dentro de la Plataforma, a los datos de contacto que registraste. Si no querés recibir los mensajes que no sean necesarios para el servicio, pedínoslo por correo o WhatsApp y dejamos de enviártelos (no hay una opción para eso dentro de la aplicación). Algunos avisos son obligatorios (por ejemplo, cambios en estos Términos, seguridad de la cuenta o eliminación de datos).',
          },
        ],
      },
    ],
  },
  {
    title: '16. Modificaciones de los Términos',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '16.1.',
            text: 'Podemos modificar estos Términos. Publicaremos la nueva versión con su fecha y, si el cambio es sustancial, te avisaremos con al menos [30] días de anticipación.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '16.2.',
            text: 'Son cambios sustanciales los que afecten precios, uso de tus datos, funcionamiento de la inteligencia artificial, plazos de conservación y eliminación, limitación de responsabilidad, ley aplicable o jurisdicción.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '16.3.',
            text: 'Si no estás de acuerdo con un cambio sustancial, podés darte de baja sin costo antes de que entre en vigencia. Si seguís usando la Plataforma después de esa fecha, se entenderá que aceptás el cambio, salvo que se trate de un nuevo uso de datos personales que requiera tu consentimiento expreso (ver 8.8).',
          },
        ],
      },
    ],
  },
  {
    title: '17. Ley aplicable y resolución de conflictos',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '17.1.',
            text: 'Estos Términos se rigen por las leyes de la República Argentina.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '17.2.',
            text: 'Si surge un conflicto, nos comprometemos a intentar resolverlo primero de manera directa, escribiéndonos a t360.arg@gmail.com. Respondemos dentro de 3 días hábiles.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '17.3.',
            text: 'Si no se resuelve, serán competentes los tribunales ordinarios con competencia en el domicilio de la responsable (Villa Giardino, Córdoba), salvo que seas consumidor o usuario en los términos de la ley, en cuyo caso podrás iniciar la acción ante los tribunales de tu domicilio, conforme a la normativa de defensa del consumidor.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '17.4.',
            text: 'Si sos consumidor, también podés presentar reclamos ante la autoridad de defensa del consumidor de tu jurisdicción. [INCLUIR enlace o datos de la autoridad de aplicación correspondiente.]',
          },
        ],
      },
    ],
  },
  {
    title: '18. Disposiciones generales',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            lead: '18.1.',
            text: 'Si alguna cláusula resultara inválida o inaplicable, el resto de los Términos sigue vigente.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '18.2.',
            text: 'Estos Términos y la Política de Privacidad son el acuerdo completo entre vos y Tambo360 sobre el uso de la Plataforma.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '18.3.',
            text: 'Podemos ceder estos Términos a una sociedad vinculada o a quien nos suceda en la operación de la Plataforma, informándote previamente. Vos no podés cederlos sin nuestro consentimiento.',
          },
        ],
      },
      {
        type: 'paragraph',
        items: [
          {
            lead: '18.4.',
            text: 'Que no exijamos el cumplimiento de una cláusula en un momento determinado no implica renunciar a hacerlo después.',
          },
        ],
      },
    ],
  },
  {
    title: 'Contacto',
    blocks: [
      {
        type: 'paragraph',
        items: [
          {
            text: 'Proyecto Tambo360 · Lorena Paola Sartori · Villa Giardino, Córdoba, Argentina · t360.arg@gmail.com · WhatsApp +54 9 11 6831-8568',
          },
        ],
      },
    ],
  },
]
