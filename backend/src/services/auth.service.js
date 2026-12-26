import { ConflictError, UnauthorizedError } from '../errors/app.error.js';
import { pickAvatarColor } from '../models/user.model.js';

/**
 * Handles account registration, authentication, and safe user serialization.
 */
export class AuthService {
  constructor({ userRepository, passwordService, tokenService }) {
    this.userRepository = userRepository;
    this.passwordService = passwordService;
    this.tokenService = tokenService;
  }

  toPublicUser(user) {
    return {
      id: user._id.toString(),
      displayName: user.displayName,
      username: user.username,
      email: user.email,
      avatarColor: user.avatarColor,
      createdAt: user.createdAt,
    };
  }

  issueAuthResult(user) {
    const token = this.tokenService.sign({
      sub: user._id.toString(),
      username: user.username,
    });

    return {
      token,
      user: this.toPublicUser(user),
    };
  }

  async signup({ displayName, username, email, password }) {
    const existing = await this.userRepository.existsByEmailOrUsername(email, username);
    if (existing) {
      if (existing.email === email.toLowerCase()) {
        throw new ConflictError('An account with this email already exists');
      }
      throw new ConflictError('That username is already taken');
    }

    const passwordHash = await this.passwordService.hash(password);
    const createdUser = await this.userRepository.create({
      displayName,
      username,
      email,
      passwordHash,
      avatarColor: pickAvatarColor(username),
    });

    return this.issueAuthResult(createdUser);
  }

  async login({ email, password }) {
    const user = await this.userRepository.findByEmail(email, { includePassword: true });
    if (!user) {
      // Generic message avoids disclosing whether an email is registered
      throw new UnauthorizedError('Invalid email or password');
    }

    const isPasswordValid = await this.passwordService.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return this.issueAuthResult(user);
  }

  getCurrentUser(user) {
    return this.toPublicUser(user);
  }
}
