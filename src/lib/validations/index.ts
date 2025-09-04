import { z } from 'zod'

export const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const signUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
})

export const magicLinkSchema = z.object({
  email: z.string().email('Invalid email address'),
})

export const createPostSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  body: z.string().min(10, 'Body must be at least 10 characters').max(10000, 'Body must be less than 10,000 characters'),
})

export type SignInFormData = z.infer<typeof signInSchema>
export type SignUpFormData = z.infer<typeof signUpSchema>
export type MagicLinkFormData = z.infer<typeof magicLinkSchema>
export type CreatePostFormData = z.infer<typeof createPostSchema>