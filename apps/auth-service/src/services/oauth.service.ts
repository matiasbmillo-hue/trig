import axios from 'axios';
import { oauthConfig } from '../config/oauth.config';

interface OAuthToken {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}

interface OAuthUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  provider: string;
}

export class OAuthService {
  /**
   * Generate authorization URL for OAuth provider
   */
  static getAuthorizationUrl(provider: 'google' | 'github' | 'microsoft', state: string): string {
    const config = oauthConfig[provider];
    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      response_type: 'code',
      state,
      scope: this.getScopes(provider),
    });

    return `${config.authorizationUrl}?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  static async getAccessToken(
    provider: 'google' | 'github' | 'microsoft',
    code: string
  ): Promise<OAuthToken> {
    const config = oauthConfig[provider];

    try {
      const response = await axios.post(config.tokenUrl, {
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        redirect_uri: config.redirectUri,
        grant_type: 'authorization_code',
      });

      return {
        accessToken: response.data.access_token,
        refreshToken: response.data.refresh_token,
        expiresIn: response.data.expires_in,
      };
    } catch (error) {
      throw new Error(`Failed to get access token from ${provider}: ${error}`);
    }
  }

  /**
   * Get user info from OAuth provider
   */
  static async getUserInfo(provider: 'google' | 'github' | 'microsoft', accessToken: string): Promise<OAuthUser> {
    const config = oauthConfig[provider];

    try {
      const response = await axios.get(config.userInfoUrl, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
        },
      });

      return this.normalizeUserInfo(provider, response.data);
    } catch (error) {
      throw new Error(`Failed to get user info from ${provider}: ${error}`);
    }
  }

  /**
   * Normalize user info from different providers
   */
  private static normalizeUserInfo(provider: string, data: any): OAuthUser {
    switch (provider) {
      case 'google':
        return {
          id: data.id,
          email: data.email,
          name: data.name,
          avatar: data.picture,
          provider: 'google',
        };
      case 'github':
        return {
          id: data.id.toString(),
          email: data.email,
          name: data.name || data.login,
          avatar: data.avatar_url,
          provider: 'github',
        };
      case 'microsoft':
        return {
          id: data.id,
          email: data.userPrincipalName || data.mail,
          name: data.displayName,
          avatar: undefined,
          provider: 'microsoft',
        };
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }

  /**
   * Get required scopes for each provider
   */
  private static getScopes(provider: string): string {
    switch (provider) {
      case 'google':
        return 'openid email profile';
      case 'github':
        return 'user:email';
      case 'microsoft':
        return 'User.Read';
      default:
        return '';
    }
  }
}
