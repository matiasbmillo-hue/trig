import { Request, Response } from 'express';
import { OAuthService } from '../services/oauth.service';
import crypto from 'crypto';

export class OAuthController {
  /**
   * Initiate OAuth flow - redirect to provider
   */
  static initiateOAuth(req: Request, res: Response): void {
    const { provider } = req.params;
    const state = crypto.randomBytes(16).toString('hex');

    // Store state in session for validation
    if (!req.session) {
      res.status(400).json({ error: 'Session not available' });
      return;
    }

    req.session.oauthState = state;

    try {
      const authUrl = OAuthService.getAuthorizationUrl(
        provider as 'google' | 'github' | 'microsoft',
        state
      );
      res.redirect(authUrl);
    } catch (error) {
      res.status(400).json({ error: `Invalid provider: ${provider}` });
    }
  }

  /**
   * OAuth callback handler
   */
  static async handleOAuthCallback(req: Request, res: Response): Promise<void> {
    const { provider } = req.params;
    const { code, state } = req.query;

    if (!req.session) {
      res.status(400).json({ error: 'Session not available' });
      return;
    }

    // Validate state parameter
    if (state !== req.session.oauthState) {
      res.status(401).json({ error: 'Invalid state parameter' });
      return;
    }

    if (!code || typeof code !== 'string') {
      res.status(400).json({ error: 'Missing authorization code' });
      return;
    }

    try {
      // Exchange code for access token
      const token = await OAuthService.getAccessToken(
        provider as 'google' | 'github' | 'microsoft',
        code
      );

      // Get user info
      const user = await OAuthService.getUserInfo(provider as 'google' | 'github' | 'microsoft', token.accessToken);

      // Store user and token in session
      req.session.user = user;
      req.session.oauthToken = token;

      // Redirect to dashboard or return token
      res.json({
        success: true,
        user,
        token: token.accessToken,
      });
    } catch (error) {
      console.error('OAuth callback error:', error);
      res.status(500).json({ error: 'Authentication failed' });
    }
  }

  /**
   * Get current user
   */
  static getCurrentUser(req: Request, res: Response): void {
    if (!req.session?.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    res.json(req.session.user);
  }

  /**
   * Logout
   */
  static logout(req: Request, res: Response): void {
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          res.status(500).json({ error: 'Logout failed' });
          return;
        }
        res.json({ success: true, message: 'Logged out' });
      });
    } else {
      res.json({ success: true, message: 'Logged out' });
    }
  }
}
