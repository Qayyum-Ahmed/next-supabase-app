import Link from 'next/link'
import { formatDate, generateExcerpt } from '@/lib/utils'
import { Calendar, User } from 'lucide-react'
import type { Post } from '@/types'

interface PostCardProps {
  post: Post
}

export function PostCard({ post }: PostCardProps) {
  const excerpt = post.excerpt || generateExcerpt(post.body || '', 200)

  return (
    <article className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="mb-4">
          <Link href={`/blog/${post.id}`}>
            <h2 className="text-xl font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-2">
              {post.title}
            </h2>
          </Link>
        </div>

        <div className="mb-4">
          <p className="text-gray-600 leading-relaxed line-clamp-3">
            {excerpt}
          </p>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <User className="w-4 h-4" />
              <span>{post.author_name || 'Anonymous'}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <time dateTime={post.published_at}>
                {formatDate(post.published_at)}
              </time>
            </div>
          </div>

          <Link
            href={`/blog/${post.id}`}
            className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            Read more →
          </Link>
        </div>
      </div>
    </article>
  )
}