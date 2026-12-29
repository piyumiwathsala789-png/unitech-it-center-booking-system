import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';

export async function register(req, res, next) {
  try {
    const { fullName, studentId, email, department, password } = req.body;

    if (!fullName || !studentId || !email || !password) {
      return res.status(400).json({
        message: 'Full name, student ID, email, and password are required.',
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedStudentId = String(studentId).trim().toUpperCase();

    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { studentId: normalizedStudentId }],
    });

    if (existing) {
      return res.status(409).json({
        message: 'A student account with this Student ID or Email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName: String(fullName).trim(),
      studentId: normalizedStudentId,
      email: normalizedEmail,
      department: department ? String(department).trim() : 'Computer Science',
      passwordHash,
      role: 'student',
    });

    const token = signToken(user);

    return res.status(201).json({
      message: 'Student registration successful.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { studentId, email, identifier, password } = req.body;
    const loginKey = String(identifier || studentId || email || '').trim();

    if (!loginKey || !password) {
      return res.status(400).json({
        message: 'Student ID or email and password are required.',
      });
    }

    const user = await User.findOne({
      $or: [
        { email: loginKey.toLowerCase() },
        { studentId: loginKey.toUpperCase() },
      ],
    }).select('+passwordHash');

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = signToken(user);

    return res.json({
      message: 'Login successful.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMe(req, res) {
  return res.json({
    user: req.user.toSafeObject(),
  });
}
