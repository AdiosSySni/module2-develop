const jwt = require('jsonwebtoken')

// ─── Admin authentication middleware ─────────────────────────────────────────
function authenticate(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(403).json({ message: 'Forbidden for you' })
  }
  try {
    req.admin = jwt.verify(header.slice(7), process.env.JWT_SECRET)
    next()
  } catch {
    res.status(403).json({ message: 'Forbidden for you' })
  }
}

// ─── User authentication middleware ──────────────────────────────────────────
function authenticateUser(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(403).json({ message: 'Forbidden for you' })
  }
  try {
    req.user = jwt.verify(header.slice(7), process.env.JWT_SECRET)
    next()
  } catch {
    res.status(403).json({ message: 'Forbidden for you' })
  }
}

module.exports = { authenticate, authenticateUser }
