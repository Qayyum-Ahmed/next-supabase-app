'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@apollo/client'
import { createPostSchema, type CreatePostFormData } from '@/lib/validations'
import { CREATE_POST, GET_POSTS } from '@/lib/apollo/queries'
import { createClient } from '@/lib/supabase/client'
import { generateExcerpt } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toaster'
import { Loader2 } from 'lucide-react'

export function CreatePostForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreatePostFormData>({
    resolver: zodResolver(createPostSchema),
  })

  const [createPost] = useMutation(CREATE_POST, {
    update(cache, { data }) {
      // Optimistic update - add the new post to the cache
      if (data?.insert_posts_one) {
        const newPost = data.insert_posts_one
        
        try {
          // Update the GET_POSTS query cache
          const existingPosts = cache.readQuery({
            query: GET_POSTS,
            variables: { limit: 5, offset: 0 },
          }) as any

          if (existingPosts) {
            cache.writeQuery({
              query: GET_POSTS,
              variables: { limit: 5, offset: 0 },
              data: {
                ...existingPosts,
                posts: [newPost, ...existingPosts.posts.slice(0, 4)], // Keep only 5 posts
                posts_aggregate: {
                  ...existingPosts.posts_aggregate,
                  aggregate: {
                    ...existingPosts.posts_aggregate.aggregate,
                    count: existingPosts.posts_aggregate.aggregate.count + 1,
                  },
                },
              },
            })
          }
        } catch (error) {
          // Cache update failed, but mutation succeeded
          console.log('Cache update failed:', error)
        }
      }
    },
  })

  const onSubmit = async (data: CreatePostFormData) => {
    try {
      setIsSubmitting(true)

      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        toast({
          type: 'error',
          title: 'Authentication required',
          description: 'Please sign in to create a post.',
        })
        router.push('/auth/signin')
        return
      }

      const authorName = user.user_metadata?.full_name || user.email || 'Anonymous'
      const excerpt = generateExcerpt(data.body, 200)

      // Create the post
      const { data: result, errors } = await createPost({
        variables: {
          title: data.title,
          body: data.body,
          excerpt,
          author_id: user.id,
          author_name: authorName,
        },
      })

      if (errors) {
        throw new Error(errors[0]?.message || 'Failed to create post')
      }

      if (result?.insert_posts_one) {
        toast({
          type: 'success',
          title: 'Post created!',
          description: 'Your post has been published successfully.',
        })

        // Reset form
        reset()

        // Redirect to the new post
        router.push(`/blog/${result.insert_posts_one.id}`)
      }
    } catch (error) {
      console.error('Create post error:', error)
      toast({
        type: 'error',
        title: 'Failed to create post',
        description: error instanceof Error ? error.message : 'Something went wrong. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Title Field */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
          Title <span className="text-red-500">*</span>
        </label>
        <Input
          id="title"
          {...register('title')}
          placeholder="Enter your post title..."
          className={errors.title ? 'border-red-300' : ''}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      {/* Body Field */}
      <div>
        <label htmlFor="body" className="block text-sm font-medium text-gray-700 mb-2">
          Content <span className="text-red-500">*</span>
        </label>
        <Textarea
          id="body"
          {...register('body')}
          placeholder="Write your post content here..."
          rows={15}
          className={errors.body ? 'border-red-300' : ''}
        />
        {errors.body && (
          <p className="mt-1 text-sm text-red-600">{errors.body.message}</p>
        )}
        <p className="mt-2 text-sm text-gray-500">
          Tip: You can use line breaks to format your content. The first 200 characters will be used as the excerpt.
        </p>
      </div>

      {/* Submit Button */}
      <div className="flex items-center justify-end space-x-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        
        <Button
          type="submit"
          disabled={isSubmitting}
          className="min-w-[120px]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Publishing...
            </>
          ) : (
            'Publish Post'
          )}
        </Button>
      </div>
    </form>
  )
}