module.exports = {
  secret: process.env.JWT_SECRET || 'agro_commerce_jwt_secret_dev_key_2026',
  expiresIn: process.env.JWT_EXPIRES_IN || '1d',
};
