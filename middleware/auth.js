// middleware/auth.js
module.exports = function authMiddleware(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.redirect('/');
  }
  next();
};