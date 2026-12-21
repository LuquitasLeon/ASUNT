/** Falla al arrancar, y no a mitad de camino, si falta configuración. */
export function validateEnv(env: Record<string, unknown>): Record<string, unknown> {
  const missing = ['DATABASE_URL', 'JWT_SECRET'].filter((key) => !env[key]);
  if (missing.length) throw new Error(`Falta configurar: ${missing.join(', ')}. Corré "npm run setup".`);
  if (String(env.JWT_SECRET).length < 32) throw new Error('JWT_SECRET necesita al menos 32 caracteres');
  return env;
}
