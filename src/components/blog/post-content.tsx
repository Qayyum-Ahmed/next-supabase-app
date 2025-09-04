import Link from 'next/link'
import { formatDate } from '@/lib/utils'
import { ArrowLeft, Calendar, User } from 'lucide-react'
import type { Post } from '@/types'

interface PostContentProps {
  post: Post
}

export function PostContent({ post }: PostContentProps) {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Navigation */}
      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to all posts
        </Link>
      </div>

      {/* Article Header */}
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-6 leading-tight">
          {post.title}
        </h1>
        
        <div className="flex items-center space-x-6 text-gray-600 border-b border-gray-200 pb-6">
          <div className="flex items-center space-x-2">
            <User className="w-5 h-5" />
            <span className="font-medium">{post.author_name || 'Anonymous'}</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <time dateTime={post.published_at}>
              {formatDate(post.published_at)}
            </time>
          </div>
        </div>
      </header>

      {/* Article Content */}
      <article className="prose prose-lg max-w-none">
        <div 
          className="text-gray-800 leading-relaxed"
          style={{ whiteSpace: 'pre-wrap' }}
        >
          {post.body}
        </div>
      </article>

      {/* Article Footer */}
      <footer className="mt-12 pt-8 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            Published on {formatDate(post.published_at)}
            {post.updated_at !== post.created_at && (
              <span className="ml-2">
                • Updated on {formatDate(post.updated_at)}
              </span>
            )}
          </div>
          
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            ← Back to blog
          </Link>
        </div>
      </footer>
    </div>
  )
}