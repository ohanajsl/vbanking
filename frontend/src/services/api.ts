const api_url = "http://192.168.1.154:8000"

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(
    `${api_url}${endpoint}`,
    {
      ...options,
      headers: {
        "Content-Type": "Application/json",
        ...options.headers
      }
    }
  )
  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || `something went wrong fetching ${endpoint} resource`)
  }
  return result as T
}