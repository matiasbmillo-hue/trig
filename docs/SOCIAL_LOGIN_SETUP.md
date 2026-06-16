# Social Login Setup Guide

This guide explains how to set up and configure social login with Google, GitHub, and Microsoft OAuth providers.

## Prerequisites

- Node.js 16+
- pnpm
- OAuth applications created with each provider

## Supported Providers

- **Google**: OAuth 2.0
- **GitHub**: OAuth 2.0
- **Microsoft**: OAuth 2.0

## Setup Steps

### 1. Create OAuth Applications

#### Google
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized redirect URIs: `http://localhost:3000/auth/google/callback`
6. Copy Client ID and Client Secret

#### GitHub
1. Go to [GitHub Settings > Developer settings > OAuth Apps](https://github.com/settings/developers)
2. Create New OAuth App
3. Set Authorization callback URL: `http://localhost:3000/auth/github/callback`
4. Copy Client ID and Client Secret

#### Microsoft
1. Go to [Azure Portal](https://portal.azure.com/)
2. Navigate to App registrations
3. Create New registration
4. Add Redirect URI: `http://localhost:3000/auth/microsoft/callback`
5. Create Client Secret
6. Copy Application (client) ID and Client Secret

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and add your credentials:

```bash
cp apps/auth-service/.env.example apps/auth-service/.env.local
```

Fill in the following variables:

```env
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
MICROSOFT_CLIENT_ID=your_microsoft_client_id
MICROSOFT_CLIENT_SECRET=your_microsoft_client_secret
SESSION_SECRET=generate_a_random_string
```

### 3. Install Dependencies

```bash
pnpm install
```

### 4. API Endpoints

#### Initiate OAuth Flow
```
GET /auth/:provider
```
Redirects to the OAuth provider's authorization URL.

**Supported providers**: `google`, `github`, `microsoft`

#### OAuth Callback
```
GET /auth/:provider/callback?code=CODE&state=STATE
```
Handles the OAuth callback. Returns user info and access token.

#### Get Current User
```
GET /auth/me
```
Returns the currently authenticated user.

#### Logout
```
POST /auth/logout
```
Destroys the user session.

## Usage Example

### Frontend (React/Vue)

```javascript
// Initiate login
function loginWithGoogle() {
  window.location.href = '/auth/google';
}

// Handle callback (optional - server handles it)
// After successful login, user is redirected back

// Get current user
async function getCurrentUser() {
  const response = await fetch('/auth/me');
  const user = await response.json();
  return user;
}

// Logout
async function logout() {
  await fetch('/auth/logout', { method: 'POST' });
  window.location.href = '/';
}
```

## Security Considerations

1. **State Parameter**: Used to prevent CSRF attacks
2. **Secure Sessions**: Use secure session configuration in production
3. **HTTPS**: Always use HTTPS in production
4. **Secret Rotation**: Regularly rotate session secrets
5. **Token Storage**: Never store tokens in localStorage; use httpOnly cookies
6. **Scope Minimization**: Request only necessary scopes

## Troubleshooting

### Invalid State Parameter
- Clear cookies and try again
- Ensure session is properly configured

### Authorization Code Invalid
- Code may have expired (usually 10 minutes)
- Try logging in again

### User Info Not Retrieved
- Check if scopes are correct for the provider
- Verify access token permissions

## Environment-Specific Configuration

### Development
```
http://localhost:3000/auth/:provider/callback
```

### Production
```
https://yourdomain.com/auth/:provider/callback
```

## Next Steps

1. Connect to your user database
2. Implement user creation/update logic
3. Add JWT token generation for API authentication
4. Implement refresh token rotation
5. Add role-based access control (RBAC)

## References

- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [GitHub OAuth](https://docs.github.com/en/developers/apps/building-oauth-apps)
- [Microsoft OAuth 2.0](https://docs.microsoft.com/en-us/azure/active-directory/develop/v2-oauth2-auth-code-flow)
