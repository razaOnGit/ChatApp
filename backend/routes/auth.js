const express = require('express')
const { register, login, verify } = require('../controllers/authController')
const { validateRegister, validateLogin } = require('../middleware/validation')
const auth = require('../middleware/auth')

const router = express.Router()

// POST /api/auth/register
router.post('/register', validateRegister, register)

// POST /api/auth/login  
router.post('/login', validateLogin, login)

// GET /api/auth/verify - Verify token
router.get('/verify', auth, verify)

module.exports = router