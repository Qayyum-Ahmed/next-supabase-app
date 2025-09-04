'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createClient } from '@/lib/supabase/client'
import { 
  signInSchema, 
  signUpSchema, 
  magicLinkSchema,
  type SignInFormData, 
  type SignUpFormData,
  type MagicLinkFormData 
} from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/toaster'
import { Loader2, Mail } from 'lucide-react'

type AuthMode = 'signin' | 'signup' | 'magic-link'

interface AuthFormProps {
  mode: AuthMode
}

type FormData = SignInFormData | SignUpFormData | MagicLinkFormData

export function AuthForm({ mode: initialMode }: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  const getSchema = () => {
    switch (mode) {
      case 'signin':
        return signInSchema
      case 'signup':
        return signUpSchema
      case 'magic-link':
        return magicLinkSchema
      default:
        return signInSchema
    }
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(getSchema()),
  })

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true)
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      
      if (error) throw error
    } catch (error) {
      toast({
        type: 'error',
        title: 'Authentication failed',
        description: error instanceof Error ? error.message : 'Failed to sign in with Google',
      })
      setIsLoading(false)
    }
  }

  const onSubmit = async (data: FormData) => {
    try {
      setIsLoading(true)

      if (mode === 'signin') {
        const { email, password } = data as SignInFormData
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        
        if (error) throw error

        toast({
          type: 'success',
          title: 'Welcome back!',
          description: 'You have been signed in successfully.',
        })
        
        router.push('/')
      } 
      else if (mode === 'signup') {
        const { email, password, fullName } = data as SignUpFormData
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        })
        
        if (error) throw error

        toast({
          type: 'success',
          title: 'Account created!',
          description: 'Please check your email to verify your account.',
        })
      } 
      else if (mode === 'magic-link') {
        const { email } = data as MagicLinkFormData
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        })
        
        if (error) throw error

        toast({
          type: 'success',
          title: 'Magic link sent!',
          description: 'Please check your email for the sign-in link.',
        })
      }
    } catch (error) {
      toast({
        type: 'error',
        title: 'Authentication failed',
        description: error instanceof Error ? error.message : 'Something went wrong',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode)
    reset()
  }

  const getTitle = () => {
    switch (mode) {
      case 'signin':
        return 'Sign In'
      case 'signup':
        return 'Sign Up'
      case 'magic-link':
        return 'Magic Link'
      default:
        return 'Sign In'
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900">{getTitle()}</h3>
      </div>

      {/* Google OAuth Button */}
      <Button
        type="button"
        variant="outline"
        onClick={handleGoogleSignIn}
        disabled={isLoading}
        className="w-full"
      >
        <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        Continue with Google
      </Button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-gray-500">Or continue with</span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email Field */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <Input
            id="email"
            type="email"
            {...register('email')}
            placeholder="Enter your email"
            className={errors.email ? 'border-red-300' : ''}
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
          )}
        </div>

        {/* Full Name Field (Signup only) */}
        {mode === 'signup' && (
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <Input
              id="fullName"
              {...register('fullName')}
              placeholder="Enter your full name"
              className={(errors as any).fullName ? 'border-red-300' : ''}
            />
            {(errors as any).fullName && (
              <p className="mt-1 text-sm text-red-600">{(errors as any).fullName.message}</p>
            )}
          </div>
        )}

        {/* Password Field (Signin/Signup only) */}
        {mode !== 'magic-link' && (
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <Input
              id="password"
              type="password"
              {...register('password')}
              placeholder="Enter your password"
              className={(errors as any).password ? 'border-red-300' : ''}
            />
            {(errors as any).password && (
              <p className="mt-1 text-sm text-red-600">{(errors as any).password.message}</p>
            )}
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {mode === 'signin' ? 'Signing in...' : mode === 'signup' ? 'Creating account...' : 'Sending link...'}
            </>
          ) : (
            <>
              {mode === 'signin' && 'Sign In'}
              {mode === 'signup' && 'Create Account'}
              {mode === 'magic-link' && (
                <>
                  <Mail className="w-4 h-4 mr-2" />
                  Send Magic Link
                </>
              )}
            </>
          )}
        </Button>
      </form>

      {/* Mode Switcher */}
      <div className="space-y-2">
        {mode === 'signin' && (
          <div className="flex justify-center space-x-4 text-sm">
            <button
              type="button"
              onClick={() => switchMode('magic-link')}
              className="text-blue-600 hover:text-blue-800 underline"
            >
              Use magic link instead
            </button>
          </div>
        )}

        {mode === 'magic-link' && (
          <div className="flex justify-center space-x-4 text-sm">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="text-blue-600 hover:text-blue-800 underline"
            >
              Use password instead
            </button>
          </div>
        )}
      </div>
    </div>
  )
}