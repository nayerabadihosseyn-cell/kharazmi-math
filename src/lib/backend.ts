/**
 * لایه‌ی اختیاری پشتیبان (Supabase REST).
 *
 * سایت بدون تنظیم این فایل کاملاً کار می‌کند (حالت محلی/آفلاین). برای فعال‌سازی
 * قابلیت‌های آنلاین — همگام‌سازی یادداشت‌ها، کلاس‌ها، اعلان‌ها و لیگ —
 * متغیرهای زیر را در محیط بیلد تنظیم کنید:
 *
 *   VITE_SUPABASE_URL=https://<project>.supabase.co
 *   VITE_SUPABASE_ANON_KEY=<anon-key>
 *
 * کلید anon در مرورگر عمومی است؛ دسترسی به داده باید با سیاست‌های
 * Row Level Security (RLS) روی هر جدول محدود شود. هیچ‌گاه کلید سرویس
 * (service_role) را در این فایل یا در کد فرانت‌اند قرار ندهید.
 */
export interface BackendClient {
  rows<T>(table: string, query?: Record<string, string>): Promise<T[]>
  insert<T>(table: string, row: Record<string, unknown>): Promise<T>
  update<T>(table: string, id: string, row: Record<string, unknown>): Promise<T>
  remove(table: string, id: string): Promise<void>
}

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const backendConfigured = Boolean(url && anonKey)

function endpoint(path: string): string {
  return `${(url as string).replace(/\/$/, '')}/rest/v1/${path}`
}

function headers(extra: Record<string, string> = {}): HeadersInit {
  return {
    apikey: anonKey as string,
    Authorization: `Bearer ${anonKey}`,
    'Content-Type': 'application/json',
    ...extra,
  }
}

export function getBackend(): BackendClient | null {
  if (!backendConfigured) return null
  return {
    async rows<T>(table: string, query: Record<string, string> = {}): Promise<T[]> {
      const params = new URLSearchParams(query)
      const response = await fetch(`${endpoint(table)}?${params.toString()}`, { headers: headers() })
      if (!response.ok) throw new Error(`دریافت داده‌ها از ${table} ناموفق بود (${response.status})`)
      return response.json() as Promise<T[]>
    },
    async insert<T>(table: string, row: Record<string, unknown>): Promise<T> {
      const response = await fetch(endpoint(table), { method: 'POST', headers: headers({ Prefer: 'return=representation' }), body: JSON.stringify(row) })
      if (!response.ok) throw new Error(`افزودن ردیف به ${table} ناموفق بود (${response.status})`)
      return response.json() as Promise<T>
    },
    async update<T>(table: string, id: string, row: Record<string, unknown>): Promise<T> {
      const response = await fetch(`${endpoint(table)}?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', headers: headers({ Prefer: 'return=representation' }), body: JSON.stringify(row) })
      if (!response.ok) throw new Error(`به‌روزرسانی ${table} ناموفق بود (${response.status})`)
      return response.json() as Promise<T>
    },
    async remove(table: string, id: string): Promise<void> {
      const response = await fetch(`${endpoint(table)}?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', headers: headers() })
      if (!response.ok) throw new Error(`حذف از ${table} ناموفق بود (${response.status})`)
    },
  }
}
