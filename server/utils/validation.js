const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

const isValidEmail = (email) => EMAIL_PATTERN.test(String(email || '').trim());
const isValidPassword = (password) => PASSWORD_PATTERN.test(String(password || ''));

module.exports = { isValidEmail, isValidPassword };