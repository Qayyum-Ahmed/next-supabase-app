// app/page.tsx or app/(your)/page.tsx (your HomePage file)
import { Suspense } from 'react'
import Link from 'next/link'
import { PostList } from '@/components/blog/post-list'
import { PostListSkeleton } from '@/components/blog/post-list-skeleton'
import { LandingHero } from '@/components/landing/landing-hero'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

interface HomePageProps {
  searchParams: Promise<{ page?: string }>
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams
  const currentPage = parseInt(params.page || '1', 10)

  // request-scoped Supabase client — allowed in server component
  const supabase = await createClient() // useRequest=true by default
  const {
    data: { session },
  } = await supabase.auth.getSession()

  return (
    <div className="max-w-4xl mx-auto">
      <LandingHero />

      <div className="mt-16">
        {!session ? (
          <div className="text-center prose mx-auto">
            <h2>You must be signed in to view posts</h2>
            <p>
              Please sign in to see posts from other members.
            </p>
            {/* Link to your auth entry point — change to your real route */}
            <Link
              href="/auth" 
              className="inline-block mt-4 rounded-md px-4 py-2 bg-sky-600 text-white"
            >
              Sign in
            </Link>
          </div>
        ) : (
          <Suspense fallback={<PostListSkeleton />}>
            {/* PostList is a client component that expects to run in the browser */}
            <PostList page={currentPage} />
          </Suspense>
        )}
      </div>
    </div>
  )
}
