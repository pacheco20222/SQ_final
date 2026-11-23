// Copied unchanged from heliofi_frontend src/pages/quoting/public/validation.ts.
import { publicStrings } from './strings'

export const FIELD_ORDER = ['plan_name', 'client_name', 'client_phone', 'client_email', 'message'] as const
export type FieldName = (typeof FIELD_ORDER)[number]
export type FormValues = Record<FieldName, string>
export type FormErrors = Partial<Record<FieldName, string>>

// Mirrors apps/quoting/serializers/share.py: client_name <= 120, client_phone <= 30,
// client_email a valid address, message <= 1000, plan_name one of the proposal's plans.
// Phone is optional on the backend; this form requires it because it is the contact channel.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_CHARS = /^[+\d\s().-]+$/

export function validateForm(values: FormValues, planNames: string[]): FormErrors {
  const errors: FormErrors = {}
  const name = values.client_name.trim()
  const phone = values.client_phone.trim()
  const email = values.client_email.trim()
  const digits = phone.replace(/\D/g, '').length

  if (!planNames.includes(values.plan_name)) errors.plan_name = publicStrings.errPlan
  if (!name) errors.client_name = publicStrings.errNameRequired
  else if (name.length > 120) errors.client_name = publicStrings.errNameLong
  if (!phone) errors.client_phone = publicStrings.errPhoneRequired
  else if (phone.length > 30 || !PHONE_CHARS.test(phone) || digits < 10 || digits > 15) errors.client_phone = publicStrings.errPhoneInvalid
  if (email && !EMAIL.test(email)) errors.client_email = publicStrings.errEmailInvalid
  if (values.message.trim().length > 1000) errors.message = publicStrings.errMessageLong
  return errors
}

export function mapServerErrors(fieldErrors: Record<string, string[]>): FormErrors {
  const errors: FormErrors = {}
  for (const field of FIELD_ORDER) {
    if (fieldErrors[field]) errors[field] = field === 'plan_name' ? publicStrings.errPlan : publicStrings.errServerField
  }
  return errors
}
