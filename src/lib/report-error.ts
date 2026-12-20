type ErrorContext = Record<string, unknown>

type ParsedDsn = {
  protocol: string
  host: string
  publicKey: string
  projectId: string
}

function parseDsn(dsn: string): ParsedDsn | null {
  try {
    const url = new URL(dsn)
    const projectId = url.pathname.replace(/^\//, '')
    if (!url.username || !projectId) return null
    return {
      protocol: url.protocol,
      host: url.host,
      publicKey: url.username,
      projectId,
    }
  } catch {
    return null
  }
}

function toError(value: unknown): Error {
  if (value instanceof Error) return value
  return new Error(typeof value === 'string' ? value : JSON.stringify(value))
}

/**
 * Logs an error and, when SENTRY_DSN is configured, sends it to Sentry using
 * the envelope endpoint. Dependency-free so it works in any runtime.
 */
export async function reportError(error: unknown, context: ErrorContext = {}): Promise<void> {
  const err = toError(error)
  console.error(`[error] ${err.message}`, context)

  const dsn = process.env.SENTRY_DSN
  if (!dsn) return

  const parsed = parseDsn(dsn)
  if (!parsed) return

  const eventId = crypto.randomUUID().replaceAll('-', '')
  const sentAt = new Date().toISOString()

  const event = {
    event_id: eventId,
    timestamp: sentAt,
    platform: 'javascript',
    level: 'error',
    environment: process.env.NODE_ENV,
    message: err.message,
    exception: {
      values: [
        {
          type: err.name,
          value: err.message,
          stacktrace: err.stack
            ? {
                frames: err.stack
                  .split('\n')
                  .slice(1)
                  .map((line) => ({ filename: line.trim() }))
                  .reverse(),
              }
            : undefined,
        },
      ],
    },
    extra: context,
  }

  const envelope = [
    JSON.stringify({ event_id: eventId, sent_at: sentAt }),
    JSON.stringify({ type: 'event', content_type: 'application/json' }),
    JSON.stringify(event),
  ].join('\n')

  try {
    await fetch(`${parsed.protocol}//${parsed.host}/api/${parsed.projectId}/envelope/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-sentry-envelope',
        'X-Sentry-Auth': `Sentry sentry_version=7, sentry_client=hollali-portfolio/1.0, sentry_key=${parsed.publicKey}`,
      },
      body: envelope,
      cache: 'no-store',
    })
  } catch {
    // Reporting must never break the request it is reporting on.
  }
}
