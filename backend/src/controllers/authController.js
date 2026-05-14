const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

const signup = async (req, res) => {
  console.log(`Signup attempt for email: ${req.body.email}`);
  try {
    const { name, email, password } = req.body;
    if (!email || !password) {
      console.warn('Signup failed: Email and password are required');
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword },
    });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    console.log(`Signup successful for email: ${user.email}`);
    res.status(201).json({ message: 'User created successfully', token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error(`Signup error for ${req.body.email}:`, error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const login = async (req, res) => {
  console.log(`Login attempt for email: ${req.body.email}`);
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      console.warn('Login failed: Email and password are required');
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      console.warn(`Login failed: User not found for email: ${email}`);
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      console.warn(`Login failed: Invalid password for email: ${email}`);
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    console.log(`Login successful for email: ${user.email}`);
    res.json({ message: 'Login successful', token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error(`Login error for ${req.body.email}:`, error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getMe = async (req, res) => {
  res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email } });
};

module.exports = { signup, login, getMe };
