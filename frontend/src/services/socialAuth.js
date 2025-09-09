// Social Authentication Service
// This service handles Google and Facebook OAuth authentication

// Google OAuth Configuration
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your-google-client-id';

// Facebook OAuth Configuration
export const FACEBOOK_APP_ID = import.meta.env.VITE_FACEBOOK_APP_ID || 'your-facebook-app-id';

// Google OAuth functions
export const googleAuth = {
  // Initialize Google OAuth
  init: () => {
    if (typeof window !== 'undefined' && window.google) {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: googleAuth.handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });
    }
  },

  // Render Google Sign-In button
  render: (elementId) => {
    if (typeof window !== 'undefined' && window.google) {
      window.google.accounts.id.renderButton(
        document.getElementById(elementId),
        { 
          theme: 'outline', 
          size: 'large',
          width: '100%',
          text: 'signin_with'
        }
      );
    }
  },

  // Handle Google OAuth response
  handleCredentialResponse: async (response) => {
    try {
      // Decode the JWT token to get user info
      const payload = JSON.parse(atob(response.credential.split('.')[1]));
      
      const userData = {
        email: payload.email,
        firstName: payload.given_name,
        lastName: payload.family_name,
        picture: payload.picture,
        provider: 'google',
        providerId: payload.sub,
        emailVerified: payload.email_verified
      };

      return userData;
    } catch (error) {
      console.error('Error processing Google response:', error);
      throw new Error('Failed to process Google authentication');
    }
  },

  // Trigger Google Sign-In
  signIn: () => {
    if (typeof window !== 'undefined' && window.google) {
      window.google.accounts.id.prompt();
    }
  }
};

// Facebook OAuth functions
export const facebookAuth = {
  // Initialize Facebook SDK
  init: () => {
    if (typeof window !== 'undefined' && window.FB) {
      window.FB.init({
        appId: FACEBOOK_APP_ID,
        cookie: true,
        xfbml: true,
        version: 'v18.0'
      });
    }
  },

  // Facebook Login
  login: () => {
    return new Promise((resolve, reject) => {
      if (typeof window !== 'undefined' && window.FB) {
        window.FB.login((response) => {
          if (response.authResponse) {
            // Get user info
            window.FB.api('/me', { fields: 'id,name,email,picture' }, (userInfo) => {
              if (userInfo && !userInfo.error) {
                const [firstName, ...lastNameParts] = userInfo.name.split(' ');
                const lastName = lastNameParts.join(' ');
                
                const userData = {
                  email: userInfo.email,
                  firstName: firstName,
                  lastName: lastName,
                  picture: userInfo.picture?.data?.url,
                  provider: 'facebook',
                  providerId: userInfo.id,
                  emailVerified: true // Facebook emails are typically verified
                };
                
                resolve(userData);
              } else {
                reject(new Error('Failed to get Facebook user info'));
              }
            });
          } else {
            reject(new Error('Facebook login was cancelled or failed'));
          }
        }, { scope: 'email,public_profile' });
      } else {
        reject(new Error('Facebook SDK not loaded'));
      }
    });
  },

  // Check Facebook login status
  getLoginStatus: () => {
    return new Promise((resolve, reject) => {
      if (typeof window !== 'undefined' && window.FB) {
        window.FB.getLoginStatus((response) => {
          resolve(response);
        });
      } else {
        reject(new Error('Facebook SDK not loaded'));
      }
    });
  }
};

// Load required SDKs
export const loadSocialSDKs = () => {
  // Load Google OAuth SDK
  if (!document.querySelector('script[src*="accounts.google.com"]')) {
    const googleScript = document.createElement('script');
    googleScript.src = 'https://accounts.google.com/gsi/client';
    googleScript.async = true;
    googleScript.defer = true;
    document.head.appendChild(googleScript);
  }

  // Load Facebook SDK
  if (!document.querySelector('script[src*="connect.facebook.net"]')) {
    const facebookScript = document.createElement('script');
    facebookScript.src = 'https://connect.facebook.net/en_US/sdk.js';
    facebookScript.async = true;
    facebookScript.defer = true;
    facebookScript.crossOrigin = 'anonymous';
    document.head.appendChild(facebookScript);
  }
};

// Initialize social auth when SDKs are loaded
export const initializeSocialAuth = () => {
  // Wait for Google SDK to load
  const checkGoogle = setInterval(() => {
    if (typeof window !== 'undefined' && window.google) {
      googleAuth.init();
      clearInterval(checkGoogle);
    }
  }, 100);

  // Wait for Facebook SDK to load
  const checkFacebook = setInterval(() => {
    if (typeof window !== 'undefined' && window.FB) {
      facebookAuth.init();
      clearInterval(checkFacebook);
    }
  }, 100);
};

export default {
  googleAuth,
  facebookAuth,
  loadSocialSDKs,
  initializeSocialAuth
};
