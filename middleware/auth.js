// middleware/auth.js
module.exports = function authMiddleware(req, res, next) {
  if (!req.session || !req.session.user || !req.session.user.db_path) {
    return res.redirect('/login'); // genelde login sayfasına yönlendirirsin
  }
  next();
};
