const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Email confirmation and password reset tokens are GUIDs issued by the API.
export const isValidToken = (token) => typeof token === 'string' && UUID_PATTERN.test(token);
