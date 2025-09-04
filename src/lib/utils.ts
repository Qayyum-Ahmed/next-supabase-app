import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export function truncateText(text: string, length: number): string {
  if (text.length <= length) return text
  return text.slice(0, length).trim() + '...'
}

export function generateExcerpt(content: string, length: number = 200): string {
  // Remove HTML tags and extra whitespace
  const plainText = content.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
  return truncateText(plainText, length)
}

export function createSearchParams(params: Record<string, string | number>): string {
  const searchParams = new URLSearchParams()
  
  Object.entries(params).forEach(([key, value]) => {
    searchParams.set(key, String(value))
  })
  
  return searchParams.toString()
}