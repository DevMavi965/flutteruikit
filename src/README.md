# Flutter UI Hub 🎨

A complete web application for sharing and discovering Flutter UI components. Developers can browse beautiful Flutter widgets, view their code, and upload their own components to share with the community.

## 🚀 Features

### Public Features
- **Browse Components**: Explore a curated collection of Flutter UI components
- **Search & Filter**: Find components by name, description, tags, or category
- **Component Categories**: Organized into Buttons, Cards, Dashboards, App Bars, Forms, Lists, Navigation, Dialogs, Charts, and more
- **Component Details**: View preview images, full Flutter code, tags, and metadata
- **One-Click Copy**: Copy Flutter code to clipboard instantly
- **Related Components**: Discover similar components in the same category

### Developer Features
- **User Authentication**: Email/password signup and login with Supabase Auth
- **Upload Components**: Share your Flutter widgets with the community
- **Edit Components**: Update your uploaded components anytime
- **Delete Components**: Remove components you no longer want to share
- **Developer Profile**: View all your uploaded components in one place
- **Image Upload**: Add preview images stored securely in Supabase Storage

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Supabase Client** for authentication

### Backend
- **Supabase** (PostgreSQL database, Authentication, Storage)
- **Hono** web server running on Supabase Edge Functions
- **Key-Value Store** for data persistence

## 📁 Project Structure

```
/
├── App.tsx                          # Main application component with routing
├── components/
│   ├── Header.tsx                   # Navigation header with auth
│   ├── ComponentCard.tsx            # Component preview card
│   ├── SearchBar.tsx                # Search and category filter
│   └── CodeBlock.tsx                # Code display with copy button
├── pages/
│   ├── Home.tsx                     # Homepage with component grid
│   ├── ComponentDetail.tsx          # Component detail view
│   ├── Login.tsx                    # Login page
│   ├── Signup.tsx                   # Signup page
│   ├── Upload.tsx                   # Component upload/edit form
│   └── Profile.tsx                  # User profile and components
├── lib/
│   └── api.ts                       # API client functions
├── utils/
│   └── supabase/
│       ├── client.tsx               # Supabase client singleton
│       └── info.tsx                 # Supabase project info
├── supabase/
│   └── functions/
│       └── server/
│           └── index.tsx            # Backend API server
└── styles/
    └── globals.css                  # Global styles and Tailwind config
```

## 🎯 Key Components

### Backend API Routes

All routes are prefixed with `/make-server-b176720a`:

- `POST /signup` - Create new user account
- `POST /upload-component` - Upload new component (auth required)
- `GET /components` - Get all components
- `GET /component/:id` - Get single component with author info
- `GET /user-components/:userId` - Get all components by user
- `PUT /component/:id` - Update component (auth required, owner only)
- `DELETE /component/:id` - Delete component (auth required, owner only)
- `GET /profile/:userId` - Get user profile

### Data Models

#### Component
```typescript
{
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  code: string;
  previewImageURL: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
}
```

#### Profile
```typescript
{
  id: string;
  email: string;
  name: string;
  createdAt: string;
}
```

## 🔐 Authentication Flow

1. **Signup**: User creates account via backend `/signup` endpoint
   - Backend creates user with Supabase Auth (email auto-confirmed)
   - User profile stored in KV store
   - Frontend signs in user automatically

2. **Login**: User signs in with Supabase Auth client
   - Session stored in browser
   - Access token used for authenticated API calls

3. **Protected Routes**: Upload, Edit, Delete, Profile require authentication
   - Backend validates access token for protected endpoints
   - Only component owners can edit/delete their components

## 💾 Data Storage

### Key-Value Store
Uses Supabase KV store with prefix-based organization:
- `profile:{userId}` - User profiles
- `component:{componentId}` - Component data

### File Storage
Supabase Storage bucket `make-b176720a-flutter-components`:
- Stores component preview images
- Signed URLs with 10-year expiration
- Private bucket with secure access

## 🎨 UI/UX Features

- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop
- **Clean Modern Design**: Professional UI inspired by ui.dev and flutterawesome.com
- **Smooth Transitions**: Hover effects and animations for better UX
- **Loading States**: Spinners and disabled states during async operations
- **Error Handling**: User-friendly error messages
- **Mobile Navigation**: Collapsible hamburger menu on mobile devices

## 🚦 Getting Started

The application is already configured and ready to use. Simply:

1. **Browse Components**: Visit the homepage to explore available components
2. **Sign Up**: Create an account to start uploading components
3. **Upload**: Click "Upload" and fill out the form with your component details
4. **Share**: Your component will be visible to all users immediately

## 🔧 Development Notes

### Authentication
- Email confirmation is automatically enabled (no email server required)
- Sessions persist across page refreshes
- Logout clears session and redirects to homepage

### Image Upload
- Images are converted to base64 for transfer
- Stored as PNG in Supabase Storage
- Signed URLs ensure secure access

### Search & Filtering
- Real-time client-side search
- Filter by category
- Search matches title, description, and tags

## 📝 Future Enhancements

Potential features for future development:
- Dark mode toggle
- Component ratings and reviews
- Bookmark/favorite components
- Sort by popularity or date
- Public API endpoint
- Component categories expansion
- Social auth providers (Google, GitHub)
- Developer avatars
- Component download statistics

## 🎓 Learn More

- [Supabase Documentation](https://supabase.com/docs)
- [Flutter Documentation](https://flutter.dev/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [React Documentation](https://react.dev)

## 📄 License

This project is built for demonstration purposes as part of Flutter UI Hub.

---

Built with ❤️ using React, Tailwind CSS, and Supabase
