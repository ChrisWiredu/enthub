import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();
const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

const JWT_SECRET = process.env.API_JWT_SECRET || 'change_me';
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || 'change_me_too';
const REFRESH_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 7);

function signTokens(payload: any) {
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign(payload, REFRESH_SECRET, { expiresIn: `${REFRESH_TTL_DAYS}d` });
  return { accessToken, refreshToken };
}

function setRefreshCookie(res: Response, token: string) {
  res.cookie('refresh', token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: false,
    maxAge: REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000,
  });
}

const RegisterSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3),
  password: z.string().min(6),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

app.post('/auth/register', async (req: Request, res: Response) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  const { email, username, password, firstName, lastName } = parsed.data;
  try {
    const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
    if (existing) return res.status(409).json({ error: 'User exists' });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { email, username, passwordHash, firstName, lastName } });
    // ensure base role buyer
    const buyerRole = await prisma.role.upsert({ where: { name: 'buyer' }, update: {}, create: { name: 'buyer' } });
    await prisma.userRole.create({ data: { userId: user.id, roleId: buyerRole.id } });
    const { accessToken, refreshToken } = signTokens({ id: user.id, username: user.username });
    setRefreshCookie(res, refreshToken);
    return res.status(201).json({
      user: { id: user.id, email: user.email, username: user.username, firstName: user.firstName, lastName: user.lastName },
      accessToken,
    });
  } catch (e: any) {
    return res.status(500).json({ error: 'Registration failed' });
  }
});

const LoginSchema = z.object({ username: z.string(), password: z.string() });
app.post('/auth/login', async (req: Request, res: Response) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  const { username, password } = parsed.data;
  try {
    const user = await prisma.user.findFirst({ where: { OR: [{ username }, { email: username }] } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) return res.status(401).json({ error: 'Invalid credentials' });
    const { accessToken, refreshToken } = signTokens({ id: user.id, username: user.username });
    setRefreshCookie(res, refreshToken);
    return res.json({
      user: { id: user.id, email: user.email, username: user.username, firstName: user.firstName, lastName: user.lastName },
      accessToken,
    });
  } catch (e: any) {
    return res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/auth/refresh', async (req: Request, res: Response) => {
  const token = req.cookies?.refresh;
  if (!token) return res.status(401).json({ error: 'No refresh token' });
  try {
    const decoded: any = jwt.verify(token, REFRESH_SECRET);
    const { accessToken, refreshToken } = signTokens({ id: decoded.id, username: decoded.username });
    setRefreshCookie(res, refreshToken);
    return res.json({ accessToken });
  } catch (e: any) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
});

function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.replace('Bearer ', '');
  try {
    (req as any).user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e: any) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

app.get('/auth/me', authMiddleware, async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: (req as any).user.id }, include: { roles: { include: { role: true } } } });
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json({
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      roles: user.roles.map(r => r.role.name),
    },
  });
});

app.get('/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({ status: 'ok', db: true, time: new Date().toISOString() });
  } catch {
    return res.status(503).json({ status: 'degraded', db: false, time: new Date().toISOString() });
  }
});

app.get('/', (_req: Request, res: Response) => {
  return res.json({
    name: 'Enterprise Hub API',
    status: 'ok',
    endpoints: ['/health', '/auth/register', '/auth/login', '/auth/me', '/businesses', '/products'],
  });
});

// Business endpoints
const BusinessCreateSchema = z.object({
  name: z.string().min(2),
  description: z.string().max(500).optional(),
  location: z.string().max(120).optional(),
});

const BusinessUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().max(500).optional(),
  location: z.string().max(120).optional(),
});

app.post('/businesses', authMiddleware, async (req: Request, res: Response) => {
  const parsed = BusinessCreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  try {
    const business = await prisma.business.create({
      data: { ownerId: (req as any).user.id, ...parsed.data },
    });
    // Ensure seller role
    const sellerRole = await prisma.role.upsert({ where: { name: 'seller' }, update: {}, create: { name: 'seller' } });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: (req as any).user.id, roleId: sellerRole.id } },
      update: {},
      create: { userId: (req as any).user.id, roleId: sellerRole.id },
    });
    return res.status(201).json({ business });
  } catch (e: any) {
    return res.status(500).json({ error: 'Failed to create business' });
  }
});

app.get('/businesses', async (_req: Request, res: Response) => {
  const businesses = await prisma.business.findMany({ orderBy: { createdAt: 'desc' } });
  return res.json({ businesses });
});

app.get('/businesses/:id', async (req: Request, res: Response) => {
  const business = await prisma.business.findUnique({ where: { id: req.params.id }, include: { products: true } });
  if (!business) return res.status(404).json({ error: 'Not found' });
  return res.json({ business });
});

app.get('/me/businesses', authMiddleware, async (req: Request, res: Response) => {
  const businesses = await prisma.business.findMany({ where: { ownerId: (req as any).user.id } });
  return res.json({ businesses });
});

app.put('/businesses/:id', authMiddleware, async (req: Request, res: Response) => {
  const parsed = BusinessUpdateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  const b = await prisma.business.findUnique({ where: { id: req.params.id } });
  if (!b) return res.status(404).json({ error: 'Not found' });
  if (b.ownerId !== (req as any).user.id) return res.status(403).json({ error: 'Forbidden' });
  const updated = await prisma.business.update({ where: { id: b.id }, data: parsed.data });
  return res.json({ business: updated });
});

app.delete('/businesses/:id', authMiddleware, async (req: Request, res: Response) => {
  const b = await prisma.business.findUnique({ where: { id: req.params.id } });
  if (!b) return res.status(404).json({ error: 'Not found' });
  if (b.ownerId !== (req as any).user.id) return res.status(403).json({ error: 'Forbidden' });
  await prisma.product.deleteMany({ where: { businessId: b.id } });
  await prisma.business.delete({ where: { id: b.id } });
  return res.status(204).send();
});

// Product endpoints
const ProductCreateSchema = z.object({
  name: z.string().min(2),
  description: z.string().max(1000).optional(),
  price: z.number().positive(),
  imageUrl: z.string().url().optional(),
});

const ProductUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().max(1000).optional(),
  price: z.number().positive().optional(),
  imageUrl: z.string().url().optional(),
});

app.post('/businesses/:businessId/products', authMiddleware, async (req: Request, res: Response) => {
  const parsed = ProductCreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  const business = await prisma.business.findUnique({ where: { id: req.params.businessId } });
  if (!business) return res.status(404).json({ error: 'Business not found' });
  if (business.ownerId !== (req as any).user.id) return res.status(403).json({ error: 'Forbidden' });
  const product = await prisma.product.create({
    data: { businessId: business.id, ...parsed.data },
  });
  return res.status(201).json({ product });
});

app.get('/businesses/:businessId/products', async (req: Request, res: Response) => {
  const products = await prisma.product.findMany({ where: { businessId: req.params.businessId }, orderBy: { createdAt: 'desc' } });
  return res.json({ products });
});

app.get('/products', async (_req: Request, res: Response) => {
  const products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' }, include: { business: true } });
  return res.json({ products });
});

app.put('/products/:id', authMiddleware, async (req: Request, res: Response) => {
  const parsed = ProductUpdateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  const product = await prisma.product.findUnique({ where: { id: req.params.id }, include: { business: true } });
  if (!product) return res.status(404).json({ error: 'Not found' });
  if (product.business.ownerId !== (req as any).user.id) return res.status(403).json({ error: 'Forbidden' });
  const updated = await prisma.product.update({ where: { id: product.id }, data: parsed.data });
  return res.json({ product: updated });
});

app.delete('/products/:id', authMiddleware, async (req: Request, res: Response) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id }, include: { business: true } });
  if (!product) return res.status(404).json({ error: 'Not found' });
  if (product.business.ownerId !== (req as any).user.id) return res.status(403).json({ error: 'Forbidden' });
  await prisma.product.delete({ where: { id: product.id } });
  return res.status(204).send();
});

const PORT = Number(process.env.API_PORT || 4001);
app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
