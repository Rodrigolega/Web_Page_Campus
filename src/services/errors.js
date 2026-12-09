export class IntegrationError extends Error {
  constructor(code, message, { status, details, cause } = {}) {
    super(message, { cause });
    this.name = "IntegrationError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function isAuthenticationError(error) {
  return error?.code === "UNAUTHENTICATED" || error?.status === 401;
}
