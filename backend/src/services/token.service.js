import jwt from 'jsonwebtoken';

/**
 * Encapsulates JWT signing and verification (SRP).
 */
export class TokenService {
  constructor({ secret, expiresIn }) {
    this.secret = secret;
    this.expiresIn = expiresIn;
  }

  sign(payload) {
    return jwt.sign(payload, this.secret, {
      expiresIn: this.expiresIn,
      algorithm: 'HS256',
    });
  }

  verify(token) {
    return jwt.verify(token, this.secret, {
      algorithms: ['HS256'],
    });
  }
}
