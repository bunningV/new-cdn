/**
 * Client-side date formatting hook
 */

'use client'

import { useUserSettings } from '@/contexts/user-settings-context'

interface DateSettings {
  calendarType: 'gregorian' | 'hijri'
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY/MM/DD'
  timeFormat: '12' | '24'
}

// Convert Gregorian to Hijri (same algorithm as server)
function gregorianToHijri(date: Date): { year: number; month: number; day: number } {
  const gYear = date.getFullYear()
  const gMonth = date.getMonth() + 1
  const gDay = date.getDate()

  let a = Math.floor((14 - gMonth) / 12)
  let y = gYear + 4800 - a
  let m = gMonth + (12 * a) - 3
  let jd = gDay + Math.floor((153 * m + 2) / 5) + (365 * y) + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045

  let l = jd - 1948440 + 10632
  let n = Math.floor((l - 1) / 10631)
  l = l - 10631 * n + 354
  let j = (Math.floor((10985 - l) / 5316)) * (Math.floor((50 * l) / 17719)) + (Math.floor(l / 5670)) * (Math.floor((43 * l) / 15238))
  l = l - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29
  
  const hMonth = Math.floor((24 * l) / 709)
  const hDay = l - Math.floor((709 * hMonth) / 24)
  const hYear = 30 * n + j - 30

  return { year: hYear, month: hMonth, day: hDay }
}

export function useDateFormatter() {
  const { settings: userSettings } = useUserSettings()

  // Extract date-related settings from user settings
  const settings: DateSettings = {
    calendarType: (userSettings?.calendarType as 'gregorian' | 'hijri') || 'gregorian',
    dateFormat: (userSettings?.dateFormat as 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY/MM/DD') || 'DD/MM/YYYY',
    timeFormat: (userSettings?.timeFormat?.replace('h', '') as '12' | '24') || '24'
  }

  const formatDate = (date: Date | string | null | undefined, includeTime = false): string => {
    if (!date) return '-'
    
    const dateObj = typeof date === 'string' ? new Date(date) : date
    if (isNaN(dateObj.getTime())) return '-'

    let formattedDate = ''

    if (settings.calendarType === 'hijri') {
      const hijri = gregorianToHijri(dateObj)
      
      if (settings.dateFormat === 'DD/MM/YYYY') {
          formattedDate = `${hijri.day}/${hijri.month}/${hijri.year} H`
      } else if (settings.dateFormat === 'MM/DD/YYYY') {
        formattedDate = `${hijri.month}/${hijri.day}/${hijri.year} H`
      } else {
        formattedDate = `${hijri.year}/${hijri.month}/${hijri.day} H`
      }
    } else {
      const day = dateObj.getDate().toString().padStart(2, '0')
      const month = (dateObj.getMonth() + 1).toString().padStart(2, '0')
      const year = dateObj.getFullYear()

      if (settings.dateFormat === 'DD/MM/YYYY') {
        formattedDate = `${day}/${month}/${year}`
      } else if (settings.dateFormat === 'MM/DD/YYYY') {
        formattedDate = `${month}/${day}/${year}`
      } else {
        formattedDate = `${year}/${month}/${day}`
      }
    }

    if (includeTime) {
      const hours = dateObj.getHours()
      const minutes = dateObj.getMinutes().toString().padStart(2, '0')

      if (settings.timeFormat === '12') {
        const period = hours >= 12 ? 'PM' : 'AM'
        const hour12 = hours % 12 || 12
        formattedDate += ` ${hour12}:${minutes} ${period}`
      } else {
        const hours24 = hours.toString().padStart(2, '0')
        formattedDate += ` ${hours24}:${minutes}`
      }
    }

    return formattedDate
  }

  const formatDateTime = (date: Date | string | null | undefined): string => {
    return formatDate(date, true)
  }

  const formatRelativeTime = (date: Date | string): string => {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    if (isNaN(dateObj.getTime())) return '-'

    const now = new Date()
    const diff = now.getTime() - dateObj.getTime()
    
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    const months = Math.floor(days / 30)
    const years = Math.floor(days / 365)

    if (seconds < 60) return 'Now'
    if (minutes < 60) return ` ${minutes} ${minutes === 1 ? 'minute' : minutes === 2 ? 'minutes' : 'minutes'} ago`
    if (hours < 24) return ` ${hours} ${hours === 1 ? 'hour' : hours === 2 ? 'hours' : 'hours'} ago`
    if (days < 30) return ` ${days} ${days === 1 ? 'day' : days === 2 ? 'days' : 'days'} ago`
    if (months < 12) return ` ${months} ${months === 1 ? 'month' : months === 2 ? 'months' : 'months'} ago`
    return ` ${years} ${years === 1 ? 'year' : years === 2 ? 'years' : 'years'} ago`
  }

  return {
    formatDate,
    formatDateTime,
    formatRelativeTime,
    settings
  }
}
