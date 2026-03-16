# Baynat Smart Systems - Customer Setup Wizard

A professional automated setup wizard for onboarding new customers into Baynat Smart Systems. This application streamlines the process of configuring cities, customers, users, and roles through an intuitive multi-step wizard interface.

## Features

- **User Authentication**: Secure login with token-based authentication
- **Hybrid Setup Wizard**: 
  - Mandatory setup steps (Cities → Customers → Users → Roles)
  - Auto-run mode with pre-configured defaults
  - Manual entry mode for custom configurations
  - Step-by-step progression with validation
- **State Management**: Context-based state with localStorage persistence
- **API Integration**: Complete API client with token management
- **Success Summary**: Detailed setup completion report with data export
- **Responsive Design**: Professional enterprise UI with dark mode support

## Prerequisites

- Node.js 18+ and npm/pnpm
- Backend API endpoint (configure in environment variables)

## Setup

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
# Backend API base URL
NEXT_PUBLIC_API_URL=http://localhost:3000

# Optional: Other configuration
NODE_ENV=development
```

### 3. Start Development Server

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

## Usage Flow

### 1. Login
- Navigate to `/login`
- Enter username and password
- Token is saved for subsequent API requests

### 2. Setup Wizard
- Automatically redirects to `/setup` after successful login
- Four mandatory setup steps:
  - **Cities**: Create locations/cities for operations
  - **Customers**: Add customer accounts
  - **Users**: Create user accounts for customers
  - **Roles**: Define user roles and permissions

### 3. Auto-Run Mode (Default)
- Automatically creates default entries for each step
- Reduces manual data entry
- Can be disabled to enter custom data
- Each step completes automatically after creating at least one entry

### 4. Manual Mode
- Uncheck "Auto-run mandatory steps" in the wizard
- Manually add individual entries
- Mark steps as complete when ready

### 5. Success Summary
- View all created resources
- See statistics on created items
- Download setup report as JSON
- Start over or navigate to dashboard

## Project Structure

```
/app
  /login                 # Authentication page
  /setup                 # Main setup wizard page
    /success            # Setup completion page
  /dashboard            # Post-setup dashboard
  page.tsx             # Root redirect page
  layout.tsx           # Root layout with providers
  globals.css          # Global styles and design tokens

/components
  /setup
    /steps
      CitiesStep.tsx    # Cities creation step
      CustomersStep.tsx # Customers creation step
      UsersStep.tsx     # Users creation step
      RolesStep.tsx     # Roles creation step
    SetupWizard.tsx    # Main wizard component

/context
  AuthContext.tsx      # Authentication state management
  SetupContext.tsx     # Setup wizard state management

/lib
  api.ts              # API client with token management
  utils.ts            # Utility functions
```

## API Integration

The application expects the following API endpoints (see `lib/api.ts`):

### Authentication
- `POST /api/auth/login` - Login with credentials

### Setup Endpoints
- `POST /api/cities` - Create city
- `GET /api/cities` - Get all cities
- `POST /api/customers` - Create customer
- `GET /api/customers` - Get all customers
- `POST /api/users` - Create user
- `GET /api/users` - Get all users
- `POST /api/roles` - Create role
- `GET /api/roles` - Get all roles

All endpoints except login require `Authorization: Bearer <token>` header.

## State Management

### AuthContext
Manages:
- User authentication state
- Access token storage (localStorage)
- User session information

### SetupContext
Manages:
- Current step tracking
- Step completion status
- Form data for each step
- Optional step toggles
- Auto-persistence to localStorage

## Design System

The application uses:
- **Colors**: Professional blue/purple color scheme with proper contrast
- **Typography**: Clean sans-serif for readability
- **Components**: Shadcn/ui components with custom theming
- **Responsive**: Mobile-first design approach
- **Accessibility**: WCAG compliant with semantic HTML

## Error Handling

- Session expiration: Automatic redirect to login on 401/403
- API errors: User-friendly error messages with retry capability
- Form validation: Real-time input validation
- Network errors: Graceful error handling with user feedback

## Security Features

- Token-based authentication
- Secure token storage (localStorage)
- Automatic session expiration handling
- Input validation and sanitization
- CORS-ready API client

## Customization

### Adding New Setup Steps

1. Create new step component in `components/setup/steps/`
2. Add step to `STEPS` array in `SetupWizard.tsx`
3. Update `SetupContext.tsx` to include new step
4. Update API client in `lib/api.ts` with new endpoints

### Modifying Default Values

Edit auto-create functions in respective step components:
- `CitiesStep.tsx`: `handleAutoCreate()`
- `CustomersStep.tsx`: `handleAutoCreate()`
- `UsersStep.tsx`: `handleAutoCreate()`
- `RolesStep.tsx`: `handleAutoCreate()`

### Changing Color Scheme

Modify design tokens in `app/globals.css`:
- Update CSS variables in `:root` and `.dark` sections
- Colors use OkLch color space for better perceptual uniformity

## Deployment

### Vercel

```bash
# Push to git repository
git push

# Deploy from Vercel dashboard or CLI
vercel deploy
```

Configure environment variables in Vercel project settings:
- `NEXT_PUBLIC_API_URL`: Your backend API endpoint

### Other Platforms

1. Build the application: `pnpm build`
2. Start production server: `pnpm start`
3. Set environment variables on the hosting platform

## Troubleshooting

### API Connection Issues
- Verify `NEXT_PUBLIC_API_URL` is correct
- Check CORS configuration on backend
- Ensure backend is running and accessible

### Authentication Failures
- Clear browser localStorage: DevTools → Application → Local Storage
- Verify credentials with backend
- Check token expiration time

### State Not Persisting
- Check browser localStorage is enabled
- Verify no browser extensions blocking storage
- Check browser privacy/incognito mode

## Browser Support

- Chrome/Edge: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Mobile browsers: iOS Safari 12+, Chrome Android latest

## Performance Optimizations

- Server-side rendering for better initial load
- Client-side state management to avoid unnecessary re-renders
- LocalStorage caching for form data
- Lazy loading of step components
- Optimized images and assets

## License

Proprietary - Baynat Smart Systems

## Support

For issues, feature requests, or questions, contact the development team.

---

**Last Updated**: 2024
**Version**: 1.0.0
