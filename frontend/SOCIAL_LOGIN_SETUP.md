# Social Login Setup Guide

This guide explains how to set up Google and Facebook OAuth authentication for the MegaMart e-commerce website.

## Prerequisites

- Node.js and npm installed
- Google Cloud Console account
- Facebook Developer account

## Google OAuth Setup

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.developers.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API and Google OAuth2 API

### 2. Configure OAuth Consent Screen

1. Go to "APIs & Services" > "OAuth consent screen"
2. Choose "External" user type
3. Fill in the required information:
   - App name: "MegaMart"
   - User support email: Your email
   - Developer contact information: Your email
4. Add scopes: `email`, `profile`, `openid`
5. Add test users if needed

### 3. Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth 2.0 Client IDs"
3. Choose "Web application"
4. Add authorized JavaScript origins:
   - `http://localhost:5173` (for development)
   - `https://yourdomain.com` (for production)
5. Copy the Client ID

### 4. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
VITE_GOOGLE_CLIENT_ID=your-google-client-id-here
```

## Facebook OAuth Setup

### 1. Create Facebook App

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click "Create App"
3. Choose "Consumer" app type
4. Fill in the required information

### 2. Configure Facebook Login

1. In your app dashboard, go to "Add Product" > "Facebook Login"
2. Choose "Web" platform
3. Add your domain to "Valid OAuth Redirect URIs":
   - `http://localhost:5173` (for development)
   - `https://yourdomain.com` (for production)

### 3. Get App ID

1. In your app dashboard, go to "Settings" > "Basic"
2. Copy the App ID

### 4. Configure Environment Variables

Add to your `.env` file:

```bash
VITE_FACEBOOK_APP_ID=your-facebook-app-id-here
```

## Backend Integration (Optional)

For production use, you should integrate social login with your backend:

1. **Google OAuth**: Verify the ID token on the server
2. **Facebook OAuth**: Verify the access token on the server
3. **User Creation**: Create user accounts in your database
4. **Session Management**: Generate JWT tokens for authenticated users

### Example Backend Endpoint

```javascript
// POST /api/auth/social-login
app.post('/api/auth/social-login', async (req, res) => {
  const { provider, token, userData } = req.body;
  
  try {
    let verifiedUser;
    
    if (provider === 'google') {
      // Verify Google ID token
      const ticket = await client.verifyIdToken({
        idToken: token,
        audience: GOOGLE_CLIENT_ID
      });
      verifiedUser = ticket.getPayload();
    } else if (provider === 'facebook') {
      // Verify Facebook access token
      const response = await axios.get(
        `https://graph.facebook.com/me?access_token=${token}`
      );
      verifiedUser = response.data;
    }
    
    // Find or create user in database
    let user = await User.findOne({ email: verifiedUser.email });
    if (!user) {
      user = await User.create({
        email: verifiedUser.email,
        firstName: verifiedUser.given_name || verifiedUser.first_name,
        lastName: verifiedUser.family_name || verifiedUser.last_name,
        provider: provider,
        providerId: verifiedUser.sub || verifiedUser.id,
        emailVerified: true
      });
    }
    
    // Generate JWT token
    const jwtToken = jwt.sign({ sub: user.id }, JWT_SECRET);
    
    res.json({ user, token: jwtToken });
  } catch (error) {
    res.status(400).json({ message: 'Social login failed' });
  }
});
```

## Testing

1. Start your development server: `npm run dev`
2. Go to `/login` or `/register`
3. Click on Google or Facebook buttons
4. Complete the OAuth flow
5. Verify you're redirected to the home page

## Troubleshooting

### Common Issues

1. **"Google login failed"**
   - Check if `VITE_GOOGLE_CLIENT_ID` is set correctly
   - Verify the domain is added to authorized origins
   - Check browser console for errors

2. **"Facebook login failed"**
   - Check if `VITE_FACEBOOK_APP_ID` is set correctly
   - Verify the domain is added to valid OAuth redirect URIs
   - Check if the Facebook app is in development mode

3. **SDK not loaded errors**
   - Check if the scripts are loading in the browser
   - Verify network connectivity
   - Check browser console for script errors

### Debug Mode

Enable debug logging by adding to your `.env`:

```bash
VITE_DEBUG=true
```

## Security Considerations

1. **HTTPS Only**: Use HTTPS in production
2. **Token Validation**: Always verify tokens on the backend
3. **Scope Limitation**: Request only necessary permissions
4. **Error Handling**: Don't expose sensitive information in error messages
5. **Rate Limiting**: Implement rate limiting for login attempts

## Production Deployment

1. Update OAuth redirect URIs to your production domain
2. Set appropriate environment variables
3. Enable HTTPS
4. Configure proper CORS settings
5. Implement proper error logging and monitoring

## Support

For additional help:
- Check the browser console for errors
- Review the network tab for failed requests
- Consult the official documentation:
  - [Google OAuth](https://developers.google.com/identity/protocols/oauth2)
  - [Facebook Login](https://developers.facebook.com/docs/facebook-login/)
