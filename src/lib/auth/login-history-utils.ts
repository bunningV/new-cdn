import prisma from "@/lib/db/prisma"

interface LoginAttemptData {
  userId: string
  status: "success" | "failed"
  ip?: string
  userAgent?: string
}

/**
 * Parse user agent to determine device type
 */
export function parseDevice(userAgent: string): string {
  const ua = userAgent.toLowerCase()
  
  if (ua.includes('iphone')) return 'iPhone'
  if (ua.includes('ipad')) return 'iPad'
  if (ua.includes('android') && ua.includes('mobile')) return 'Android Phone'
  if (ua.includes('android')) return 'Android Tablet'
  if (ua.includes('windows')) return 'Windows Desktop'
  if (ua.includes('macintosh') || ua.includes('mac os')) return 'Mac Desktop'
  if (ua.includes('linux')) return 'Linux Desktop'
  if (ua.includes('tablet')) return 'Tablet'
  
  return 'Unknown Device'
}

/**
 * Record a login attempt in the database
 */
export async function recordLoginAttempt(data: LoginAttemptData): Promise<void> {
  try {
    const device = data.userAgent ? parseDevice(data.userAgent) : 'Unknown Device'
    
    await prisma.loginHistory.create({
      data: {
        userId: data.userId,
        status: data.status,
        ip: data.ip,
        userAgent: data.userAgent,
        device,
        location: null, // Will be implemented with IP geolocation service later
      },
    })
  } catch (error) {
    console.error("Failed to record login attempt:", error)
    // Don't throw error to avoid breaking login flow
  }
}

/**
 * Extract and normalize client IP address from headers
 * Handles localhost addresses and proxy headers
 */
export function getClientIp(headers: Headers | HeadersInit): string {
  const headersList = headers instanceof Headers ? headers : new Headers(headers)
  
  // Try various proxy headers (in order of preference)
  const forwardedFor = headersList.get('x-forwarded-for')
  const realIp = headersList.get('x-real-ip')
  const cfConnectingIp = headersList.get('cf-connecting-ip')
  
  let ip = forwardedFor?.split(',')[0]?.trim() || 
           realIp?.trim() || 
           cfConnectingIp?.trim() || 
           null
  
  // Normalize localhost addresses for better UX
  if (ip === '::1' || ip === '127.0.0.1' || ip === 'localhost') {
    return 'Localhost'
  }
  
  // Filter out invalid/private IPs that might leak through
  if (ip && (ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.16.'))) {
    // Keep private IPs as-is (they might be valid in some deployments)
    return ip
  }
  
  return ip || 'Unknown IP'
}

/**
 * Get IP and User Agent from request headers
 */
export function getClientInfo(headersList: Headers) {
  const ip = getClientIp(headersList)
  const userAgent = headersList.get('user-agent') || 'Unknown User Agent'
  
  return { ip, userAgent }
}
