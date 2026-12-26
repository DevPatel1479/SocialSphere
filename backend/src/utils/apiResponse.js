/**
 * Builds consistent JSON envelopes across all API endpoints.
 */
export class ApiResponse {
  static success(res, { statusCode = 200, message = 'Success', data = null, meta = undefined } = {}) {
    const payload = {
      success: true,
      message,
      data,
    };

    if (meta !== undefined) {
      payload.meta = meta;
    }

    return res.status(statusCode).json(payload);
  }

  static created(res, message = 'Created', data = null) {
    return ApiResponse.success(res, { statusCode: 201, message, data });
  }
}
