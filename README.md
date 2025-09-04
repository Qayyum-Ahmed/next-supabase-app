# Blog Application - Next.js + Supabase + TypeScript

A modern, full-stack blog application built with Next.js 14, Supabase, and TypeScript. Features complete authentication, blog management, and a responsive design.

![Blog App Screenshot](https://via.placeholder.com/800x400/3B82F6/FFFFFF?text=Blog+Application)

## ✨ Features Overview

### 🔐 **Authentication System**
- **Email/Password** - Traditional sign-up and sign-in
- **Google OAuth** - One-click social authentication 
- **Magic Link (Passwordless)** - Email-based authentication without passwords
- **Protected Routes** - Automatic redirection for unauthorized access

### 📝 **Blog Features**
- **View Posts** - Browse paginated blog posts (5 per page)
- **Read Posts** - Full post content with author info and timestamps
- **Create Posts** - Rich text editor for authenticated users
- **Responsive Design** - Works perfectly on mobile and desktop

### 🚀 **Bonus Features Implemented**
- ✅ **ISR (Incremental Static Regeneration)** - Fast loading with automatic updates
- ✅ **Form Validation** - Real-time validation with Zod schemas
- ✅ **Optimistic UI Updates** - Instant feedback on user actions
- ✅ **Toast Notifications** - Beautiful success/error messages
- ✅ **Profile Management** - User dropdown with avatar and logout

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL database, authentication, real-time)
- **Validation**: Zod + React Hook Form
- **UI Components**: Custom components with Lucide icons
- **Styling**: Tailwind CSS with responsive design

---

## 📋 Prerequisites

Before you begin, make sure you have:

- **Node.js 18+** installed ([Download here](https://nodejs.org/))
- **npm or yarn** package manager
- **Supabase account** ([Sign up free](https://supabase.com))
- **Google Developer account** (optional, for OAuth)

---

## 🚀 Quick Start Guide

### Step 1: Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd blog-app

# Install dependencies
npm install
```

### Step 2: Set Up Supabase Project

#### Create a New Supabase Project
1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **"New Project"**
3. Choose your organization
4. Enter project details:
   - **Name**: `blog-app` (or your preferred name)
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to your users
5. Click **"Create new project"** (takes ~2 minutes)

#### Get Your Project Credentials
1. Once created, go to **Settings** → **API**
2. Copy these values (you'll need them next):
   - **Project URL** (looks like: `https://abcdefgh.supabase.co`)
   - **Project API Key** → **anon** **public** (starts with `eyJ...`)
   - **Project API Key** → **service_role** **secret** (starts with `eyJ...`)

### Step 3: Configure Environment Variables

Create a `.env.local` file in your project root:

```bash
# Copy the example file
cp .env.local.example .env.local
```

Edit `.env.local` with your Supabase credentials:

```env
# Replace with your actual Supabase project values
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Optional: Random string for ISR revalidation
REVALIDATION_TOKEN=your-random-secret-here
```

### Step 4: Set Up Database Schema

1. Go to your Supabase dashboard
2. Click **SQL Editor** in the sidebar
3. Click **"New query"**
4. Copy and paste this complete schema:

```sql
-- Create profiles table for user data
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create posts table for blog posts
CREATE TABLE posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  excerpt TEXT,
  author_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  author_name TEXT,
  published_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Profiles policies (who can read/write user profiles)
CREATE POLICY "Public profiles are viewable by everyone" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Posts policies (who can read/write blog posts)
CREATE POLICY "Posts are viewable by everyone" ON posts
  FOR SELECT USING (true);

CREATE POLICY "Users can create posts" ON posts
  FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own posts" ON posts
  FOR UPDATE USING (auth.uid() = author_id);

-- Function to automatically create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to run the function when a new user signs up
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
```

5. Click **"Run"** to execute the schema
6. You should see "Success. No rows returned" message

### Step 5: Configure Authentication

#### Enable Email Authentication
1. In Supabase dashboard, go to **Authentication** → **Providers**
2. **Email** should already be enabled
3. Configure email settings:
   - **Enable email confirmations**: ON (recommended)
   - **Enable email change confirmations**: ON (recommended)

#### Set Up Google OAuth (Optional)

1. **Create Google OAuth credentials:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Go to **APIs & Services** → **Credentials**
   - Click **"Create Credentials"** → **OAuth client ID**
   - Choose **Web application**
   - Add authorized redirect URI: `https://your-project-id.supabase.co/auth/v1/callback`

2. **Configure in Supabase:**
   - In Supabase, go to **Authentication** → **Providers**
   - Enable **Google**
   - Enter your Google **Client ID** and **Client Secret**
   - Save changes

#### Configure Magic Link (Already Enabled)
Magic link authentication is enabled by default with email authentication!

### Step 6: Run the Application

```bash
# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

You should see:
- **Landing page** for anonymous users with sign-up/sign-in options
- **Welcome message** for authenticated users
- **No posts message** (until you create some)

---

## 🎯 How to Use the Application

### For New Users
1. Visit the homepage
2. Click **"Get Started - It's Free"** or **"Sign In"**
3. Create account with email/password or use Google OAuth
4. Check your email for verification (if enabled)
5. Once signed in, click **"Write New Post"** to create your first post

### For Existing Users
1. Sign in with your credentials or magic link
2. Browse existing posts on the homepage
3. Click on any post title to read the full content
4. Use **"Write"** button in navigation to create new posts
5. Click your avatar in the header to access profile/logout

---

## 🔧 Authentication Configuration Details

### How Authentication Works

The application uses **Supabase Auth** with multiple authentication methods:

#### 1. Email/Password Authentication
- **Sign Up**: Creates new user account with email verification
- **Sign In**: Validates credentials and creates session
- **Session Management**: Automatic token refresh and validation
- **Security**: Passwords are hashed and secured by Supabase

#### 2. Google OAuth Flow
```
User clicks "Continue with Google" 
→ Redirects to Google authorization 
→ User approves access 
→ Google redirects to Supabase callback 
→ Supabase creates user session 
→ User redirected to application
```

#### 3. Magic Link (Passwordless)
```
User enters email 
→ Supabase sends magic link email 
→ User clicks link in email 
→ Automatic sign-in and redirect
```

### Protected Routes
- **Middleware** (`middleware.ts`) automatically protects routes:
  - `/blog/create` - Requires authentication
  - `/auth/*` - Redirects authenticated users away
  - All other routes are public

### User Data Storage
- **Authentication data**: Stored in `auth.users` (managed by Supabase)
- **Profile data**: Stored in `profiles` table (custom data)
- **Automatic profile creation**: Trigger creates profile when user signs up

---

## 🚀 Bonus Features Explained

### 1. ISR (Incremental Static Regeneration)
**What it does**: Pre-generates pages for faster loading, updates automatically

**How it works**:
- Homepage and individual post pages are statically generated
- Pages regenerate every hour or when new content is added
- Users get instant loading times with fresh content

**Files involved**:
- `app/page.tsx` - Homepage with ISR
- `app/blog/[id]/page.tsx` - Post pages with ISR
- `app/api/revalidate/route.ts` - Manual revalidation endpoint

### 2. Form Validation with Zod
**What it does**: Real-time form validation with TypeScript types

**Features**:
- **Client-side validation**: Instant feedback as user types
- **Server-side validation**: Double validation for security
- **Type safety**: Automatic TypeScript types from validation schemas
- **Custom error messages**: User-friendly validation messages

**Example**:
```typescript
const createPostSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  body: z.string().min(10, 'Content must be at least 10 characters')
})
```

### 3. Optimistic UI Updates
**What it does**: Shows changes immediately before server confirmation

**How it works**:
- User creates a post → Post appears instantly in UI
- Server processes request in background
- If successful: Change persists
- If failed: Change reverts with error message

**User benefit**: App feels instant and responsive

### 4. Toast Notification System
**What it does**: Beautiful, non-intrusive success/error messages

**Features**:
- **Auto-dismiss**: Notifications disappear after 5 seconds
- **Manual dismiss**: Users can close notifications early
- **Different types**: Success, error, warning, info styles
- **Accessible**: Screen reader friendly

### 5. Profile Management
**What it does**: Complete user profile system with avatars

**Features**:
- **Avatar display**: Shows Google profile picture or generated avatar
- **Dropdown menu**: Quick access to profile info and logout
- **Responsive**: Works on mobile and desktop
- **Auto-update**: Profile updates when user data changes

---

**Built with ❤️ using Next.js, Supabase, and TypeScript**