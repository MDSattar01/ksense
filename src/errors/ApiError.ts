export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details: unknown;

  constructor(message: string, statusCode: number = 500, code: string = 'INTERNAL_ERROR', details: unknown = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON(): {
    error: {
      message: string;
      code: string;
      statusCode: number;
      details?: unknown;
    };
  } {
    const errorObj: {
      message: string;
      code: string;
      statusCode: number;
      details?: unknown;
    } = {
      message: this.message,
      code: this.code,
      statusCode: this.statusCode
    };

    if (this.details) {
      errorObj.details = this.details;
    }

    return {
      error: errorObj
    };
  }
}

export class RateLimitError extends ApiError {
  public readonly retryAfter: number | null;

  constructor(message: string = 'Rate limit exceeded', retryAfter: number | null = null) {
    super(message, 429, 'RATE_LIMIT_ERROR');
    this.retryAfter = retryAfter;
  }
}

export class ServerError extends ApiError {
  constructor(message: string = 'Server error', statusCode: number = 500) {
    super(message, statusCode, 'SERVER_ERROR');
  }
}

export class ValidationError extends ApiError {
  constructor(message: string = 'Validation error', details: unknown = null) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

export class DataParseError extends ApiError {
  constructor(message: string = 'Failed to parse data', field: string | null = null) {
    super(message, 422, 'DATA_PARSE_ERROR', { field });
  }
}

