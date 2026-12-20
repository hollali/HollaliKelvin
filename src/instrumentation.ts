export async function register() {
  const { logEnvStatus } = await import('./lib/env')
  logEnvStatus()
}
