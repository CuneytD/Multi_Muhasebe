//middleware/checkRole.js

function checkRole(...roles) { // artık birden fazla rol kabul ediyor
  return function (req, res, next) {
    if (req.session.user && roles.includes(req.session.user.role)) {
      return next();
    }
    return res.redirect('/home');
  };
}

module.exports = checkRole;

