import { Router } from 'express';
import { OAuthController } from '../controllers/oauth.controller';

const router = Router();

/**
 * @route GET /auth/:provider
 * @description Initiate OAuth flow
 * @param provider - OAuth provider (google, github, microsoft)
 */
router.get('/:provider', (req, res) => {
  OAuthController.initiateOAuth(req, res);
});

/**
 * @route GET /auth/:provider/callback
 * @description OAuth provider callback
 * @param provider - OAuth provider (google, github, microsoft)
 * @query code - Authorization code from provider
 * @query state - State parameter for CSRF protection
 */
router.get('/:provider/callback', async (req, res) => {
  await OAuthController.handleOAuthCallback(req, res);
});

/**
 * @route GET /auth/me
 * @description Get current authenticated user
 */
router.get('/me', (req, res) => {
  OAuthController.getCurrentUser(req, res);
});

/**
 * @route POST /auth/logout
 * @description Logout user
 */
router.post('/logout', (req, res) => {
  OAuthController.logout(req, res);
});

export default router;
