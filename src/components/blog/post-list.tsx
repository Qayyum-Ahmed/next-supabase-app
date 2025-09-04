'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Pagination } from './pagination'
import { PostCard } from './post-card'
import { useToast } from '@/components/ui/toaster'
import type { Post } from '@/types'

const POSTS_PER_PAGE = 5

interface PostListProps {
  page: number
}

export function PostList({ page }: PostListProps) {
  const [posts, setPosts] = useState<Post[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()
  
  const supabase = createClient()
  const offset = (page - 1) * POSTS_PER_PAGE

  // Fetch posts function
  const fetchPosts = async () => {
    try {
      setLoading(true)
      setError(null)

      // Get posts with pagination
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('id, title, excerpt, body, author_id, author_name, published_at, created_at, updated_at')
        .order('published_at', { ascending: false })
        .range(offset, offset + POSTS_PER_PAGE - 1)

      if (postsError) {
        throw postsError
      }

      // Get total count
      const { count, error: countError } = await supabase
        .from('posts')
        .select('*', { count: 'exact', head: true })

      if (countError) {
        throw countError
      }

      // Generate excerpts for posts that don't have them
      const postsWithExcerpts = postsData?.map(post => ({
        ...post,
        excerpt: post.excerpt || (post.body ? post.body.slice(0, 200) + '...' : '')
      })) || []

      setPosts(postsWithExcerpts)
      setTotalCount(count || 0)
    } catch (err) {
      console.error('Error fetching posts:', err)
      setError(err instanceof Error ? err.message : 'Failed to load posts')
    } finally {
      setLoading(false)
    }
  }

  // Initial fetch and page change
  useEffect(() => {
    fetchPosts()
  }, [page, offset])

  // Real-time subscription for new posts
  useEffect(() => {
    const channel = supabase
      .channel('posts_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'posts'
        },
        (payload) => {
          console.log('New post created:', payload)
          
          // Add new post to the beginning if we're on page 1
          if (page === 1) {
            const newPost = payload.new as Post
            // Generate excerpt if not present
            if (!newPost.excerpt && newPost.body) {
              newPost.excerpt = newPost.body.slice(0, 200) + '...'
            }
            
            setPosts(currentPosts => {
              // Check if post already exists to avoid duplicates
              const existsAlready = currentPosts.some(post => post.id === newPost.id)
              if (existsAlready) return currentPosts
              
              // Add new post and maintain page size
              const updatedPosts = [newPost, ...currentPosts].slice(0, POSTS_PER_PAGE)
              return updatedPosts
            })
            
            setTotalCount(prev => prev + 1)
            
            // Show notification for new posts (only if it's not from current user)
            toast({
              type: 'info',
              title: 'New post published! ✨',
              description: `"${newPost.title}" by ${newPost.author_name}`,
              duration: 5000,
            })
          } else {
            // Just update the total count for other pages
            setTotalCount(prev => prev + 1)
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'posts'
        },
        (payload) => {
          console.log('Post updated:', payload)
          const updatedPost = payload.new as Post
          
          setPosts(currentPosts => 
            currentPosts.map(post => 
              post.id === updatedPost.id ? { ...updatedPost, excerpt: updatedPost.excerpt || updatedPost.body?.slice(0, 200) + '...' } : post
            )
          )
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'posts'
        },
        (payload) => {
          console.log('Post deleted:', payload)
          const deletedPostId = payload.old.id
          
          setPosts(currentPosts => 
            currentPosts.filter(post => post.id !== deletedPostId)
          )
          setTotalCount(prev => Math.max(0, prev - 1))
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, page, toast])

  if (loading) return <PostListSkeleton />
  if (error) return <PostListError error={error} onRetry={fetchPosts} />

  const totalPages = Math.ceil(totalCount / POSTS_PER_PAGE)

  if (posts.length === 0) {
    return <EmptyState />
  }

  return (
    <div className="space-y-8">
      {/* Real-time indicator */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Latest Posts</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        </div>
      </div>

      <div className="grid gap-6">
        {posts.map((post, index) => (
          <div
            key={post.id}
            className={`transition-all duration-300 ${
              index === 0 && posts.length > 0 ? 'animate-fadeIn' : ''
            }`}
          >
            <PostCard post={post} />
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          baseUrl="/"
        />
      )}
    </div>
  )
}

function PostListSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
        <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
      </div>
      
      <div className="grid gap-6">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm border p-6">
            <div className="animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
              <div className="space-y-2 mb-4">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                <div className="h-4 bg-gray-200 rounded w-4/6"></div>
              </div>
              <div className="flex justify-between items-center">
                <div className="h-4 bg-gray-200 rounded w-32"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function PostListError({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="text-center py-12">
      <div className="max-w-md mx-auto">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load posts</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={onRetry}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-12">
      <div className="max-w-md mx-auto">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
        <p className="text-gray-600 mb-4">Be the first to share your story!</p>
      </div>
    </div>
  )
}