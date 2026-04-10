import { z } from 'zod'

export const $rules = {
  str: () => z.string(),
  requiredStr: () => z.string().min(1, 'Обязательное поле'),
  positiveNumber: () => z.coerce.number().positive('Введите число'),
  nonNegativeNumber: () => z.coerce.number().min(0, 'Введите число'),
  id: () => z.string().nullable(),
  requiredId: () => z.string().min(1, 'Обязательное поле'),
  dateIso: () => z.string().nullable(),
  requiredDateIso: () => z.string().min(1, 'Обязательное поле'),
  bool: () => z.boolean(),
  email: () => z.string().email('Введите email').or(z.literal('')),
  requiredEmail: () => z.string().email('Введите email'),
  price: () => z.coerce.number().min(0, 'Введите цену'),
  requiredPrice: () => z.coerce.number().positive('Введите цену'),
}
