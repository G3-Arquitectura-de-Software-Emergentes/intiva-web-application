// Production always uses the Vercel proxy. Stale dashboard variables must not
// redirect authenticated browser requests to the previous backend.
export const apiBaseUrl = import.meta.env.PROD
  ? '/api/v1'
  : `${import.meta.env.VITE_API_BASE_URL ?? ''}${import.meta.env.VITE_API_PATH ?? '/api/v1'}`

export const signInEndpointPath = import.meta.env.PROD
  ? 'authentication/sign-in'
  : (import.meta.env.VITE_SIGN_IN_PATH || 'authentication/sign-in')
