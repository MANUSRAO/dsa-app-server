import { isValidSession } from '../sessions.js';

export function getTokenFromRequest(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

// Gate that rejects any request without a valid session token.
export function requireAuth(req, res, next) {
  const token = getTokenFromRequest(req);
  if (!isValidSession(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.token = token;
  next();
}
