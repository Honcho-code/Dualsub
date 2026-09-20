import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

const SECRET = process.env.JWT_SECRET || 'dualsub_dev_secret_2024';

export const signToken = (payload) =>
  jwt.sign(payload, SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

export const verifyToken = (token) => {
  try { return jwt.verify(token, SECRET); }
  catch { return null; }
};

export const getAuthUser = (request) => {
  const header = request.headers.get('authorization') || '';
  const token  = header.startsWith('Bearer ') ? header.slice(7) : null;
  return token ? verifyToken(token) : null;
};

export const unauthorized = (msg = 'Not authenticated') =>
  NextResponse.json({ error: msg }, { status: 401 });

export const forbidden = (msg = 'Access denied') =>
  NextResponse.json({ error: msg }, { status: 403 });
