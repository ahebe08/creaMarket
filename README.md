# CréaMarket - Marketplace for African Creatives

CréaMarket is a comprehensive marketplace platform connecting creative professionals (graphic designers, UI/UX designers, illustrators, print designers, Canva/Figma template creators, front-end developers, product designers) with clients who want to buy or sell digital creations.

## Features

### 1. User Authentication & Profiles
- Email/password authentication
- User roles: Client, Creative, or Both
- Creative profiles with:
  - Profile photo and bio
  - External portfolio link
  - Gallery of creations
  - Statistics and follower count
  - Pro badge for premium users

### 2. Creations Marketplace
- Secure digital file upload (PSD, AI, FIG, SVG, PNG, JPG, HTML, CSS, React)
- Rich metadata: title, description, price, license, format, tags, category
- Preview images with watermark support
- Advanced search and filtering:
  - By software (Figma, Photoshop, Illustrator, Canva, etc.)
  - By type (UI/UX, Illustration, Print, Templates, Web)
  - By style, price, popularity, date
- Social features: likes and follows
- Follow creatives for new content notifications

### 3. Payment & Transactions
- Mobile Money payment integration (Orange, MTN, Moov Africa, Wave)
- VISA card payments
- Escrow system for secure transactions
- Order history and transaction tracking
- Payout system for Pro creatives

### 4. Freemium Model
- **Free Plan**:
  - Limited publications (5 per month)
  - Basic social features
  - Public creative profile

- **Pro Plan** (3,000 FCFA/month):
  - Unlimited publications
  - Detailed statistics
  - Priority visibility in search
  - Direct WhatsApp messaging
  - Exclusive Pro badge

### 5. Security & Reliability
- Automatic file upload verification
- Download protection with unique links
- SSL/TLS secure payments
- Row Level Security (RLS) on all database tables
- GDPR-compliant user privacy

### 6. Design & UX/UI
- Modern, intuitive, and responsive interface
- Orange/White color palette
- Smooth navigation between pages
- Mobile-first design approach

## Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Lucide React** for icons

### Backend & Database
- **Supabase** (PostgreSQL)
  - Authentication
  - Database with Row Level Security
  - Storage for file uploads
  - Real-time subscriptions
- **REST API** via Supabase Client

### Database Schema

#### Tables
1. **profiles** - User profile information
2. **creations** - Digital creations/products
3. **transactions** - Purchase transactions
4. **likes** - User likes on creations
5. **follows** - User follow relationships
6. **notifications** - User notifications
7. **subscriptions** - Pro subscription management

#### Storage
- **creations** bucket - Stores preview images and main files

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd creamarket
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Run database migrations
The migrations are already applied in your Supabase project:
- `create_creamarket_schema` - Main database schema
- `create_storage_buckets` - Storage buckets for files

5. Start the development server
```bash
npm run dev
```

6. Build for production
```bash
npm run build
```

## Project Structure

```
creamarket/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Navbar.tsx
│   │   ├── CreationCard.tsx
│   │   └── AuthModal.tsx
│   ├── contexts/            # React contexts
│   │   └── AuthContext.tsx
│   ├── lib/                 # Utility libraries
│   │   └── supabase.ts
│   ├── pages/               # Application pages
│   │   ├── HomePage.tsx
│   │   ├── ExplorePage.tsx
│   │   ├── ProfilePage.tsx
│   │   ├── UploadPage.tsx
│   │   ├── CreationDetailPage.tsx
│   │   ├── NotificationsPage.tsx
│   │   └── SubscriptionPage.tsx
│   ├── App.tsx              # Main application component
│   ├── main.tsx             # Application entry point
│   └── index.css            # Global styles
├── public/                  # Static assets
├── .env                     # Environment variables
└── package.json             # Project dependencies
```

## Usage Guide

### For Creatives

1. **Sign Up**: Create an account as a Creative or Both
2. **Complete Profile**: Add bio, portfolio link, and profile photo
3. **Upload Creations**:
   - Go to Upload page
   - Fill in creation details
   - Upload preview image and main file
   - Set price and license type
   - Add relevant tags
4. **Manage Creations**: View statistics, likes, and downloads
5. **Upgrade to Pro**: Get unlimited uploads and priority visibility

### For Clients

1. **Sign Up**: Create an account as a Client or Both
2. **Browse Creations**: Use search and filters to find what you need
3. **View Details**: Click on any creation to see full details
4. **Purchase**:
   - Click "Buy Now"
   - Select payment method (Mobile Money or VISA)
   - Complete payment
   - Download your files
5. **Follow Creatives**: Get notified of new uploads

### For Admins

- Access admin features through database direct access
- Monitor transactions and disputes
- Verify Pro creative accounts
- Moderate content and handle reports

## Payment Integration

### Mobile Money Integration
The application includes payment flow structure for:
- Orange Money
- MTN Mobile Money
- Moov Money
- Wave

**Note**: Payment provider integration requires:
1. API credentials from each provider
2. Webhook endpoints for payment confirmation
3. Callback handling for transaction status

### VISA Integration
Requires integration with a payment gateway like:
- Stripe
- Flutterwave
- Paystack

## Deployment

### Staging Environment
1. Set up Supabase project
2. Configure environment variables
3. Deploy frontend to Vercel/Netlify
4. Test all features

### Production Environment
1. Configure production Supabase project
2. Set production environment variables
3. Enable custom domain
4. Set up monitoring and analytics
5. Configure payment provider webhooks
6. Enable SSL/TLS

## Environment Variables

Required environment variables:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## API Documentation

### Supabase Client Usage

#### Authentication
```typescript
// Sign up
await supabase.auth.signUp({ email, password })

// Sign in
await supabase.auth.signInWithPassword({ email, password })

// Sign out
await supabase.auth.signOut()
```

#### Database Queries
```typescript
// Fetch creations
const { data, error } = await supabase
  .from('creations')
  .select('*, profiles(*)')
  .eq('category', 'ui-ux')
  .order('created_at', { ascending: false })

// Insert creation
const { error } = await supabase
  .from('creations')
  .insert({ ...creationData })

// Like creation
await supabase
  .from('likes')
  .insert({ user_id, creation_id })
```

#### File Storage
```typescript
// Upload file
const { error } = await supabase.storage
  .from('creations')
  .upload(path, file)

// Get public URL
const { data } = supabase.storage
  .from('creations')
  .getPublicUrl(path)
```

## Security Considerations

### Row Level Security (RLS)
All tables have RLS enabled with policies:
- Users can only update their own profiles
- Users can only view approved creations
- Users can only manage their own creations
- Transaction access restricted to buyer and seller

### File Upload Security
- Files are stored in user-specific folders
- Preview files are publicly accessible
- Main files require authentication
- File size and type validation

### Payment Security
- All transactions use escrow system
- Sensitive payment data never stored
- SSL/TLS encryption for all communications
- Transaction verification before file access

## Performance Optimization

- Lazy loading of images
- Pagination for large lists
- Indexed database queries
- CDN for static assets
- Optimized bundle size

## Future Enhancements

1. **Real-time Chat**: Direct messaging between users
2. **Review System**: Ratings and reviews for creations
3. **Advanced Analytics**: Detailed sales and engagement metrics
4. **Mobile App**: Native iOS and Android applications
5. **API Access**: Developer API for third-party integrations
6. **Bulk Operations**: Upload and manage multiple files at once
7. **Collections**: Curated collections of creations
8. **Referral Program**: Reward users for referrals

## Support & Contributing

For issues, questions, or contributions, please contact the development team.

## License

All rights reserved. This is a proprietary application for CréaMarket.

---

Built with ❤️ for African Creatives
