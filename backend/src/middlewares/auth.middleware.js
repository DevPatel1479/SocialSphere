import { UnauthorizedError } from '../errors/app.error.js';

/**
 * Verifies Bearer JWT tokens and attaches the authenticated user to req.user.
 * Depends on injected tokenService and userRepository (Dependency Inversion).
 */
export class AuthMiddleware {
  constructor({ tokenService, userRepository }) {
    this.tokenService = tokenService;
    this.userRepository = userRepository;
  }

  extractToken(req) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return null;
    }
    const token = header.slice(7).trim();
    return token || null;
  }

  requireAuth = async (req, _res, next) => {
    try {
      const token = this.extractToken(req);
      if (!token) {
        throw new UnauthorizedError('Authentication token is missing');
      }

      const payload = this.tokenService.verify(token);
      const user = await this.userRepository.findById(payload.sub);

      if (!user) {
        throw new UnauthorizedError('Account no longer exists');
      }

      req.user = user;
      return next();
    } catch (error) {
      return next(error);
    }
  };

  optionalAuth = async (req, _res, next) => {
    try {
      const token = this.extractToken(req);
      if (!token) {
        req.user = null;
        return next();
      }

      const payload = this.tokenService.verify(token);
      const user = await this.userRepository.findById(payload.sub);
      req.user = user || null;
      return next();
    } catch {
      // Public routes should still work cleanly if an optional token is stale
      req.user = null;
      return next();
    }
  };
}
