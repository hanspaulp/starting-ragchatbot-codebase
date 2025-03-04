'use server'

import createServerSupabaseClient from '../utils/supabase/server'
import { sendEmail } from '../utils/email'

export async function addToWaitlist(email: string) {
  try {
    const supabase = await createServerSupabaseClient()
    const { error: dbError } = await supabase
      .from('waitlist')
      .insert([
        {
          email,
          invite_sent: false,
          invite_used: false,
        },
      ])

    if (dbError) {
      if (dbError.message.includes('waitlist_email_key')) {
        return { error: 'This email is already on our waitlist! We\'ll notify you when your invite is ready.' }
      }
      return { error: dbError.message }
    }

    const { error: emailError } = await sendEmail({
      to: email,
      template: 'waitlist_welcome'
    })

    if (emailError) {
      console.error('Failed to send welcome email:', emailError)
      return { 
        success: true, 
        warning: 'You\'ve been added to the waitlist, but we couldn\'t send the confirmation email. Please check your spam folder or contact support.'
      }
    }

    return { success: true }
  } catch (error) {
    console.error('Waitlist error:', error)
    return { error: 'Failed to join waitlist. Please try again.' }
  }
} 