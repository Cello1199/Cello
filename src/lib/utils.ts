import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency,
  }).format(amount)
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('de-DE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('de-DE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export function formatPercent(value: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value)
}

export function calculateROI(netProceeds: number, totalCost: number): number {
  if (totalCost === 0) return 0
  return (netProceeds - totalCost) / totalCost
}

export function calculateNetProceeds(
  salePrice: number,
  platformFees: number,
  paymentFees: number,
  shippingCost: number,
  otherCosts: number
): number {
  return salePrice - platformFees - paymentFees - shippingCost - otherCosts
}

export function calculateProfit(netProceeds: number, totalCost: number): number {
  return netProceeds - totalCost
}

export function calculateTotalCost(
  purchasePrice: number,
  shippingCost: number = 0,
  customsCost: number = 0,
  otherCosts: number = 0
): number {
  return purchasePrice + shippingCost + customsCost + otherCosts
}

export function getProfitColor(profit: number): string {
  if (profit > 0) return 'text-green-600 dark:text-green-400'
  if (profit < 0) return 'text-red-600 dark:text-red-400'
  return 'text-gray-600 dark:text-gray-400'
}

export function getROIColor(roi: number): string {
  if (roi > 0.5) return 'text-green-600 dark:text-green-400'
  if (roi > 0.2) return 'text-blue-600 dark:text-blue-400'
  if (roi > 0) return 'text-gray-600 dark:text-gray-400'
  return 'text-red-600 dark:text-red-400'
}
