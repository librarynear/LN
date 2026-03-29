import { type NextRequest, NextResponse } from 'next/server'
import { auth } from '@/utils/firebase/client'
import { applyActionCode, verifyPasswordResetCode } from 'firebase/auth'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const mode = searchParams.get('mode') // 'verifyEmail' or 'resetPassword'
  const oobCode = searchParams.get('oobCode')
  const next = searchParams.get('next') ?? '/'

  const redirectTo = request.nextUrl.clone()
  redirectTo.pathname = next
  redirectTo.searchParams.delete('mode')
  redirectTo.searchParams.delete('oobCode')
  redirectTo.searchParams.delete('next')

  if (oobCode && mode) {
    try {
      if (mode === 'verifyEmail') {
        // Verify email
        await applyActionCode(auth, oobCode)
        redirectTo.searchParams.delete('next')
        return NextResponse.redirect(redirectTo)
      } else if (mode === 'resetPassword') {
        // Verify password reset code
        await verifyPasswordResetCode(auth, oobCode)
        redirectTo.pathname = '/reset-password'
        redirectTo.searchParams.set('oobCode', oobCode)
        return NextResponse.redirect(redirectTo)
      }
    } catch (error) {
      console.error('Error verifying action code:', error)
      redirectTo.pathname = '/error'
      return NextResponse.redirect(redirectTo)
    }
  }

  // return the user to an error page with some instructions
  redirectTo.pathname = '/error'
  return NextResponse.redirect(redirectTo)
}