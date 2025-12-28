# Deployment Guide

Complete guide for deploying bbnexdo Chronicles to production.

## Pre-Deployment Checklist

### Environment

- [ ] All environment variables documented
- [ ] `.env.example` is up to date
- [ ] No secrets committed to repository

### Code Quality

- [ ] `npm run lint` passes (or warnings only)
- [ ] `npm run test:run` passes
- [ ] No console errors in development

### Build

- [ ] `npm run build` succeeds locally
- [ ] `npm run preview` works correctly
- [ ] Assets load correctly in preview

### Supabase (if using cloud saves)

- [ ] Supabase project created
- [ ] Database schema applied (`supabase/schema.sql`)
- [ ] Row Level Security enabled
- [ ] Production URL added to allowed origins
- [ ] Anonymous sign-ups enabled (if using email auth)
- [ ] Google OAuth configured (if using)

## Deployment Options

### Option 1: Vercel (Recommended)

#### Setup

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Vite configuration

3. **Configure Environment Variables**
   In Vercel project settings, add:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Access your game at the provided URL

#### Custom Domain (Optional)

1. Go to Project Settings > Domains
2. Add your custom domain
3. Configure DNS as instructed
4. SSL is automatic

### Option 2: Netlify

1. **Build locally**
   ```bash
   npm run build
   ```

2. **Deploy**
   - Go to [netlify.com](https://netlify.com)
   - Drag and drop the `dist` folder
   - Or connect GitHub for continuous deployment

3. **Environment Variables**
   - Go to Site Settings > Build & Deploy > Environment
   - Add your Supabase credentials

### Option 3: Self-Hosted

1. **Build**
   ```bash
   npm run build
   ```

2. **Serve**
   The `dist` folder contains static files. Serve with any web server:

   ```bash
   # Using nginx
   server {
       listen 80;
       root /path/to/dist;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```

   ```bash
   # Using Apache (.htaccess)
   RewriteEngine On
   RewriteBase /
   RewriteRule ^index\.html$ - [L]
   RewriteCond %{REQUEST_FILENAME} !-f
   RewriteCond %{REQUEST_FILENAME} !-d
   RewriteRule . /index.html [L]
   ```

## Post-Deployment Checklist

### Functionality

- [ ] Game loads without errors
- [ ] Menu scene displays correctly
- [ ] Can start new game
- [ ] Player movement works
- [ ] All 7 regions accessible
- [ ] Farming mechanics work
- [ ] Shop UI works
- [ ] Time progresses correctly
- [ ] Day/night cycle visible

### Authentication (if configured)

- [ ] Login form displays
- [ ] Sign up works
- [ ] Login works
- [ ] Google OAuth works (if configured)
- [ ] Password reset works

### Saves (if configured)

- [ ] Save to cloud works
- [ ] Load from cloud works
- [ ] Auto-save functions
- [ ] Save indicator shows status
- [ ] Multiple save slots work

### Performance

- [ ] 60 FPS maintained
- [ ] No major frame drops
- [ ] Assets load quickly
- [ ] No network errors in console

### Cross-Browser

- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

## Supabase Production Setup

### 1. Create Production Project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Create new project (production)
3. Note the URL and anon key

### 2. Apply Schema

Run the schema in the SQL Editor:

```sql
-- From supabase/schema.sql
CREATE TABLE IF NOT EXISTS player_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  display_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_played TIMESTAMPTZ,
  total_playtime INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS game_saves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  slot_number INTEGER NOT NULL CHECK (slot_number BETWEEN 1 AND 3),
  save_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, slot_number)
);

-- Enable RLS
ALTER TABLE player_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_saves ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can read own profile"
  ON player_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON player_profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON player_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can read own saves"
  ON game_saves FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own saves"
  ON game_saves FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own saves"
  ON game_saves FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own saves"
  ON game_saves FOR DELETE
  USING (auth.uid() = user_id);
```

### 3. Configure Authentication

1. Go to Authentication > Providers
2. Enable Email (if using)
3. Configure Google OAuth (if using):
   - Add Google credentials
   - Set redirect URL to your production domain

### 4. Configure Allowed Origins

1. Go to Settings > API
2. Add your production URL to allowed origins

## Troubleshooting

### Build Fails

```bash
# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Assets Not Loading

- Check browser console for 404 errors
- Verify assets are in `public/assets/`
- Check base URL in `vite.config.ts`

### CORS Errors

- Add production URL to Supabase allowed origins
- Check for mixed content (HTTP vs HTTPS)

### Auth Not Working

- Verify environment variables are set in Vercel
- Check Supabase project URL is correct
- Ensure anon key is the public one (not service role)

### Saves Not Syncing

- Check browser console for API errors
- Verify RLS policies are applied
- Check user is authenticated

## Monitoring

### Analytics (Optional)

Add simple analytics by integrating:
- Vercel Analytics (built-in)
- Plausible
- Simple Analytics

### Error Tracking (Optional)

Consider adding:
- Sentry
- LogRocket

## Rollback

If issues occur after deployment:

1. **Vercel**: Go to Deployments, find previous working deployment, click "..." > "Promote to Production"

2. **Manual**: Re-deploy the previous git commit
   ```bash
   git revert HEAD
   git push origin main
   ```

## Updates

For subsequent deployments:

1. Make changes locally
2. Test with `npm run preview`
3. Commit and push to GitHub
4. Vercel auto-deploys from main branch

Or trigger manual deployment in Vercel dashboard.
