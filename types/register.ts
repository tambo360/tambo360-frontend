import { z } from 'zod'
export const RegisterSchema = z
  .object({
    nombre: z
      .string()
      .min(3, 'Nombre debe tener almenos 3 caracteres')
      .max(50, 'Nombre debe tener menos de 50 caracteres')
      .regex(
        /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]+$/,
        'Solo se permiten letras, espacios, apóstrofe y guion'
      ),
    correo: z
      .email('Correo electrónico no válido')
      .max(50, 'El correo electrónico no puede tener más de 50 caracteres'),
    contraseña: z
      .string()
      .nonempty('La contraseña es requerida')
      .min(8, 'La contraseña debe tener al menos 8 caracteres')
      .max(50, 'La contraseña no puede tener más de 50 caracteres')
      .refine((value) => /^(?=.*[a-z])/.test(value), {
        message: 'La contraseña debe tener al menos una letra minúscula',
      })
      .refine((value) => /^(?=.*[A-Z])/.test(value), {
        message: 'La contraseña debe tener al menos una letra mayúscula',
      })
      .refine((value) => /^(?=.*[0-9])/.test(value), {
        message: 'La contraseña debe tener al menos un número',
      })
      .refine(
        (value) => /^(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/.test(value),
        {
          message: 'La contraseña debe tener al menos un caracter especial',
        }
      )
      .refine((value) => value === value.trim(), {
        message: 'Tu contraseña tiene un espacio al inicio o al final',
      }),
    confirmarContraseña: z
      .string()
      .nonempty('La confirmación de contraseña es requerida')
      .min(8, 'La contraseña debe tener al menos 8 caracteres')
      .max(50, 'La contraseña no puede tener más de 50 caracteres')
      .refine((value) => /^(?=.*[a-z])/.test(value), {
        message: 'La contraseña debe tener al menos una letra minúscula',
      })
      .refine((value) => /^(?=.*[A-Z])/.test(value), {
        message: 'La contraseña debe tener al menos una letra mayúscula',
      })
      .refine((value) => /^(?=.*[0-9])/.test(value), {
        message: 'La contraseña debe tener al menos un número',
      })
      .refine(
        (value) => /^(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/.test(value),
        {
          message: 'La contraseña debe tener al menos un caracter especial',
        }
      ),
    aceptaTerminos: z.boolean().refine((value) => value, {
      message: 'Debes aceptar los Términos y Condiciones',
    }),
  })
  .refine((data) => data.contraseña === data.confirmarContraseña, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmarContraseña'],
  })

// aceptaTerminos solo se valida en el cliente, no se envía al backend
export type RegisterData = Omit<
  z.infer<typeof RegisterSchema>,
  'aceptaTerminos'
>
