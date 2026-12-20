type EnvSpec = { name: string; note: string }

const PRODUCTION_REQUIRED: EnvSpec[] = [
  { name: 'RESEND_API_KEY', note: 'sending email' },
  { name: 'CONTACT_EMAIL', note: 'contact form recipient' },
  { name: 'NEWSLETTER_FROM', note: 'newsletter sender' },
  { name: 'NEWSLETTER_CONFIRM_SECRET', note: 'double opt-in tokens' },
  { name: 'RESEND_WEBHOOK_SECRET', note: 'bounce/complaint webhook' },
]

const RECOMMENDED: EnvSpec[] = [
  { name: 'UPSTASH_REDIS_REST_URL', note: 'shared rate limiting' },
  { name: 'UPSTASH_REDIS_REST_TOKEN', note: 'shared rate limiting' },
  { name: 'SENTRY_DSN', note: 'error reporting' },
]

export function missingEnv(specs: EnvSpec[] = PRODUCTION_REQUIRED): EnvSpec[] {
  return specs.filter((spec) => !process.env[spec.name])
}

/**
 * Warns about missing configuration at server start. The app still runs in
 * demo mode without email env vars, so this never throws.
 */
export function logEnvStatus(): void {
  if (process.env.NODE_ENV !== 'production') return

  for (const spec of missingEnv()) {
    console.warn(`[env] ${spec.name} is not set (${spec.note})`)
  }
  for (const spec of missingEnv(RECOMMENDED)) {
    console.warn(`[env] ${spec.name} is not set (${spec.note}); using fallback`)
  }
}
