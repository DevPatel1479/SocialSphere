import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Thin HTTP adapter for authentication endpoints.
 */
export class AuthController {
  constructor(authService) {
    this.authService = authService;
  }

  signup = asyncHandler(async (req, res) => {
    const result = await this.authService.signup(req.body);
    return ApiResponse.created(res, 'Account created successfully', result);
  });

  login = asyncHandler(async (req, res) => {
    const result = await this.authService.login(req.body);
    return ApiResponse.success(res, {
      message: 'Logged in successfully',
      data: result,
    });
  });

  me = asyncHandler(async (req, res) => {
    const user = this.authService.getCurrentUser(req.user);
    return ApiResponse.success(res, {
      message: 'Profile fetched successfully',
      data: { user },
    });
  });
}
