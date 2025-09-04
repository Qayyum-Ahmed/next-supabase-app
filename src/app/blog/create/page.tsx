import { CreatePostForm } from '@/components/blog/create-post-form'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function CreatePostPage() {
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

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Create New Post
        </h1>
        <p className="text-gray-600">
          Share your thoughts and ideas with the community.
        </p>
      </div>

      {/* Create Post Form */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <CreatePostForm />
      </div>
    </div>
  )
}