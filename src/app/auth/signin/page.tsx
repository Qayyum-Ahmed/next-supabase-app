import { AuthForm } from '@/components/auth/auth-form'
import Link from 'next/link'

export default function SignInPage() {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
          <p className="mt-2 text-gray-600">
            Sign in to your account to continue
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border p-8">
          <AuthForm mode="signin" />
        </div>

        <div className="text-center text-sm">
          <span className="text-gray-600">Don't have an account? </span>
          <Link 
            href="/auth/signup" 
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Sign up here
          </Link>
        </div>
      </div>
    </div>
  )
}