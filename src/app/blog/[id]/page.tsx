// app/blog/[id]/page.tsx
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { PostContent } from '@/components/blog/post-content'
import type { Post } from '@/types'

type Props = {
  params: Promise<{ id: string }>
}

// Static generation for ISR
export async function generateStaticParams() {
  const supabase = await createClient({ useRequest: false })

  const { data: posts } = await supabase
    .from('posts')
    .select('id')
    .limit(20) 

  return (
    posts?.map((post: any) => ({
      id: post.id,
    })) ?? []
  )
}

async function getPost(id: string): Promise<Post | null> {
  const supabase = await createClient({ useRequest: false })

  const { data: post, error } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !post) {
    return null
  }

  return post
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params

  const post = await getPost(id)

  if (!post) {
    return {
      title: 'Post Not Found',
      description: 'The requested blog post could not be found.',
    }
  }

  return {
    title: post.title,
    description: post.excerpt || (post.body?.slice(0, 200) ?? '') + '...',
    openGraph: {
      title: post.title,
      description: post.excerpt || (post.body?.slice(0, 200) ?? '') + '...',
      type: 'article',
      publishedTime: post.published_at,
      authors: [post.author_name || 'Anonymous'],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt || (post.body?.slice(0, 200) ?? '') + '...',
    },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { id } = await params

  const post = await getPost(id)

  if (!post) {
    notFound()
  }

  return <PostContent post={post} />
}

export const revalidate = 3600
