'use client'
import { useRef, useState, type FormEvent } from 'react'

const FIELDS = [
  { name: 'firstName', label: 'First name', type: 'text', autoComplete: 'given-name', maxLength: 100, hint: '' },
  { name: 'lastName', label: 'Last name', type: 'text', autoComplete: 'family-name', maxLength: 100, hint: '' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', maxLength: 255, hint: 'name@example.com' },
  { name: 'phoneNumber', label: 'Phone number', type: 'tel', autoComplete: 'tel-national', maxLength: 16, hint: '07XXXXXXXX' },
] as const

type Name = (typeof FIELDS)[number]['name']
type Values = Record<Name, string>
const EMPTY: Values = { firstName: '', lastName: '', email: '', phoneNumber: '' }

// The same rules the server applies in AgentApplicationRequest.
function check(v: Values): Partial<Values> {
  const errors: Partial<Values> = {}
  if (!v.firstName) errors.firstName = 'Enter your first name.'
  if (!v.lastName) errors.lastName = 'Enter your last name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.email = 'Enter an email address like name@example.com.'
  if (!/^0\d{9}$/.test(v.phoneNumber)) errors.phoneNumber = 'Enter 10 digits starting with 0.'
  return errors
}

function failure(status: number): string {
  if (status === 409) return 'We already have an application with this email address.'
  if (status === 429) return 'Too many attempts. Wait a few minutes, then send it again.'
  if (status === 400) return 'Some details were not accepted. Check them and send again.'
  return 'Your application was not sent. Try again in a few minutes, or contact us.'
}

export default function AgentForm() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<Partial<Values>>({})
  const [problem, setProblem] = useState('')
  const [state, setState] = useState<'editing' | 'sending' | 'sent'>('editing')
  const form = useRef<HTMLFormElement>(null)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state === 'sending') return
    // People never see this field, so anything in it came from a bot.
    if (new FormData(e.currentTarget).get('website')) { setState('sent'); return }

    const clean: Values = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      phoneNumber: values.phoneNumber.replace(/[\s()-]/g, ''),
    }
    const found = check(clean)
    setErrors(found)
    setProblem('')
    const first = FIELDS.find((f) => found[f.name])
    if (first) {
      form.current?.querySelector<HTMLInputElement>(`[name="${first.name}"]`)?.focus()
      return
    }

    setState('sending')
    try {
      const response = await fetch('/api/agent-applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clean),
        signal: AbortSignal.timeout(30000),
      })
      // 201 is the server's answer for a saved application.
      if (response.status === 201) { setState('sent'); return }
      setProblem(failure(response.status))
    } catch {
      setProblem(failure(0))
    }
    setState('editing')
  }

  if (state === 'sent') {
    return (
      <div className="sent" role="status">
        <h3>Application sent</h3>
        <p>You should receive a confirmation email shortly.</p>
      </div>
    )
  }

  return (
    <form ref={form} className="apply" onSubmit={submit} noValidate>
      {FIELDS.map((f) => (
        <label key={f.name}>
          <span className="lbl">{f.label}<b aria-hidden="true"> *</b></span>
          <input name={f.name} type={f.type} autoComplete={f.autoComplete} maxLength={f.maxLength} placeholder={f.hint}
            inputMode={f.type === 'tel' ? 'numeric' : undefined} spellCheck={false} required
            aria-invalid={errors[f.name] ? true : undefined} aria-describedby={errors[f.name] ? `${f.name}-error` : undefined}
            value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
          {errors[f.name] && <span className="error" id={`${f.name}-error`}>{errors[f.name]}</span>}
        </label>
      ))}
      <input className="trap" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="error" role="alert">{problem}</p>
      <button type="submit" className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Apply to be an agent'}</button>
    </form>
  )
}
