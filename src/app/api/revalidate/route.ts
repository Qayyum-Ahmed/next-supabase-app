import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get('secret')
  
  // Check for secret to confirm this is a valid request
  if (secret !== process.env.REVALIDATION_TOKEN) {
    return NextResponse.json({ message: 'Invalid token' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { path, type } = body

    if (type === 'post') {
      // Revalidate specific post page
      revalidatePath(`/blog/${path}`)
      // Also revalidate homepage to show new posts
      revalidatePath('/')
    } else if (path) {
      revalidatePath(path)
    } else {
      // Revalidate homepage by default
      revalidatePath('/')
    }

    return NextResponse.json({ revalidated: true })
  } catch (err) {
    return NextResponse.json(
      { message: 'Error revalidating' },
      { status: 500 }
    )
  }
}