module.exports = {
  requireLogin: (req, res, next) => {
    console.log(req.session?.isUserLoggedIn)
    if (req.session?.isUserLoggedIn) {
      return next()
    }

    const acceptsHtml = req.headers.accept && req.headers.accept.includes('text/html')
    if (req.method === 'GET' && acceptsHtml) {
      return res.redirect('http://localhost:5173/login')
    }

    return res.status(401).json({ message: 'Authentication required' })
  }
}
