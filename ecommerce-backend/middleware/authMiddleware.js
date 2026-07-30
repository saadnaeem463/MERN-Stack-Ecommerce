module.exports = {
  requireLogin: (req, res, next) => {
    if (req.session?.isUserLoggedIn) {
      return next()
    }

    const acceptsHtml = req.headers.accept && req.headers.accept.includes('text/html')
    if (req.method === 'GET' && acceptsHtml) {
      return res.redirect('http://localhost:5173/login')
    }

    return res.status(401).json({ message: 'Authentication required' })
  },

  requireAdmin: (req, res, next) => {
    if (req.session?.isUserLoggedIn && req.session?.user?.role === 'admin') {
      return next()
    }

    return res.status(403).json({ message: 'Admin access required' })
  }
}