'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { PenSquare, Users, BookOpen } from 'lucide-react'
import type { AuthUser } from '@/types'

export function LandingHero() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      setLoading(false)
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded w-96 mx-auto mb-4"></div>
          <div className="h-6 bg-gray-200 rounded w-2/3 mx-auto mb-8"></div>
          <div className="h-10 bg-gray-200 rounded w-32 mx-auto"></div>
        </div>
      </div>
    )
  }

  if (user) {
    // Show welcome back message for authenticated users
    return (
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome back, {user.user_metadata?.full_name || user.email?.split('@')[0] || 'there'}! 👋
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
          Ready to share your thoughts? Check out the latest posts from our community or create your own.
        </p>
        <Link
          href="/blog/create"
          className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          <PenSquare className="w-5 h-5 mr-2" />
          Write New Post
        </Link>
      </div>
    )
  }

  // Show landing page for non-authenticated users
  return (
    <div className="text-center py-16">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Share Your Stories with the World
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-12 leading-relaxed">
          Join our community of writers and readers. Discover insightful articles, 
          tutorials, and stories, or share your own experiences with others.
        </p>

        {/* Call to Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Link
            href="/auth/signup"
            className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg"
          >
            Get Started - It's Free
          </Link>
          <Link
            href="/auth/signin"
            className="border-2 border-blue-600 text-blue-600 px-8 py-4 rounded-lg hover:bg-blue-50 transition-colors font-semibold text-lg"
          >
            Sign In
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <PenSquare className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Easy Writing</h3>
            <p className="text-gray-600">
              Create and publish your posts with our simple, intuitive editor. 
              No technical skills required.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Join Community</h3>
            <p className="text-gray-600">
              Connect with like-minded writers and readers. Share ideas, 
              get feedback, and grow together.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Discover Content</h3>
            <p className="text-gray-600">
              Explore a wide range of topics and perspectives. 
              Find your next favorite read or author.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}