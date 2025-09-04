import { AuthForm } from '@/components/auth/auth-form'
import Link from 'next/link'

export default function SignUpPage() {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Create your account</h2>
          <p className="mt-2 text-gray-600">
            Join our community and start sharing your stories
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border p-8">
          <AuthForm mode="signup" />
        </div>

        <div className="text-center text-sm">
          <span className="text-gray-600">Already have an account? </span>
          <Link 
            href="/auth/signin" 
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  )
}