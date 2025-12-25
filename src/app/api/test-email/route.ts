import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'

/**
 * POST /api/test-email
 * Test email sending functionality
 */
export async function POST(request: Request) {
  try {
    // Import email service dynamically to avoid Edge Runtime issues
    const {
      sendPasswordChangedEmail,
      sendNewLoginEmail,
      sendStorageWarningEmail,
      sendStorageFullEmail,
      sendWelcomeEmail,
    } = await import('@/lib/services/email')

    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { type, email } = body

    const userEmail = email || session.user.email
    const userName = session.user.name

    let result = false

    switch (type) {
      case 'welcome':
        result = await sendWelcomeEmail(userEmail, userName || undefined)
        break
      case 'password_changed':
        result = await sendPasswordChangedEmail(userEmail, userName || undefined)
        break
      case 'new_login':
        result = await sendNewLoginEmail(userEmail, userName || undefined, 'Chrome on Windows', 'Cairo, Egypt')
        break
      case 'storage_warning':
        result = await sendStorageWarningEmail(userEmail, userName || undefined, 90)
        break
      case 'storage_full':
        result = await sendStorageFullEmail(userEmail, userName || undefined)
        break
      default:
        return NextResponse.json(
          { error: 'Invalid email type' },
          { status: 400 }
        )
    }

    if (result) {
      return NextResponse.json({
        success: true,
        message: 'Email sent successfully',
      })
    } else {
      return NextResponse.json(
        { error: 'Failed to send email' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Test email error:', error)
    return NextResponse.json(
      { error: 'Failed to send email', details: (error as Error).message },
      { status: 500 }
    )
  }
}
