"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const prisma = new client_1.PrismaClient();
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({ origin: true, credentials: true }));
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
const JWT_SECRET = process.env.API_JWT_SECRET || 'change_me';
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || 'change_me_too';
const REFRESH_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 7);
function signTokens(payload) {
    const accessToken = jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jsonwebtoken_1.default.sign(payload, REFRESH_SECRET, { expiresIn: `${REFRESH_TTL_DAYS}d` });
    return { accessToken, refreshToken };
}
function setRefreshCookie(res, token) {
    res.cookie('refresh', token, {
        httpOnly: true,
        sameSite: 'strict',
        secure: false,
        maxAge: REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000,
    });
}
const RegisterSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    username: zod_1.z.string().min(3),
    password: zod_1.z.string().min(6),
    firstName: zod_1.z.string().optional(),
    lastName: zod_1.z.string().optional(),
});
app.post('/auth/register', async (req, res) => {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: 'Invalid input' });
    const { email, username, password, firstName, lastName } = parsed.data;
    try {
        const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
        if (existing)
            return res.status(409).json({ error: 'User exists' });
        const passwordHash = await bcryptjs_1.default.hash(password, 12);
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
    }
    catch (e) {
        return res.status(500).json({ error: 'Registration failed' });
    }
});
const LoginSchema = zod_1.z.object({ username: zod_1.z.string(), password: zod_1.z.string() });
app.post('/auth/login', async (req, res) => {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: 'Invalid input' });
    const { username, password } = parsed.data;
    try {
        const user = await prisma.user.findFirst({ where: { OR: [{ username }, { email: username }] } });
        if (!user)
            return res.status(401).json({ error: 'Invalid credentials' });
        const matches = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!matches)
            return res.status(401).json({ error: 'Invalid credentials' });
        const { accessToken, refreshToken } = signTokens({ id: user.id, username: user.username });
        setRefreshCookie(res, refreshToken);
        return res.json({
            user: { id: user.id, email: user.email, username: user.username, firstName: user.firstName, lastName: user.lastName },
            accessToken,
        });
    }
    catch (e) {
        return res.status(500).json({ error: 'Login failed' });
    }
});
app.post('/auth/refresh', async (req, res) => {
    const token = req.cookies?.refresh;
    if (!token)
        return res.status(401).json({ error: 'No refresh token' });
    try {
        const decoded = jsonwebtoken_1.default.verify(token, REFRESH_SECRET);
        const { accessToken, refreshToken } = signTokens({ id: decoded.id, username: decoded.username });
        setRefreshCookie(res, refreshToken);
        return res.json({ accessToken });
    }
    catch (e) {
        return res.status(401).json({ error: 'Invalid refresh token' });
    }
});
function authMiddleware(req, res, next) {
    const header = req.headers.authorization;
    if (!header)
        return res.status(401).json({ error: 'No token' });
    const token = header.replace('Bearer ', '');
    try {
        req.user = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        next();
    }
    catch (e) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}
app.get('/auth/me', authMiddleware, async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.user.id }, include: { roles: { include: { role: true } } } });
    if (!user)
        return res.status(404).json({ error: 'User not found' });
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
app.get('/health', async (_req, res) => {
    try {
        await prisma.$queryRaw `SELECT 1`;
        return res.json({ status: 'ok', db: true, time: new Date().toISOString() });
    }
    catch {
        return res.status(503).json({ status: 'degraded', db: false, time: new Date().toISOString() });
    }
});
app.get('/', (_req, res) => {
    return res.json({
        name: 'Enterprise Hub API',
        status: 'ok',
        endpoints: ['/health', '/auth/register', '/auth/login', '/auth/me', '/businesses', '/products'],
    });
});
// Business endpoints
const BusinessCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    description: zod_1.z.string().max(500).optional(),
    location: zod_1.z.string().max(120).optional(),
});
const BusinessUpdateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).optional(),
    description: zod_1.z.string().max(500).optional(),
    location: zod_1.z.string().max(120).optional(),
});
app.post('/businesses', authMiddleware, async (req, res) => {
    const parsed = BusinessCreateSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: 'Invalid input' });
    try {
        const business = await prisma.business.create({
            data: { ownerId: req.user.id, ...parsed.data },
        });
        // Ensure seller role
        const sellerRole = await prisma.role.upsert({ where: { name: 'seller' }, update: {}, create: { name: 'seller' } });
        await prisma.userRole.upsert({
            where: { userId_roleId: { userId: req.user.id, roleId: sellerRole.id } },
            update: {},
            create: { userId: req.user.id, roleId: sellerRole.id },
        });
        return res.status(201).json({ business });
    }
    catch (e) {
        return res.status(500).json({ error: 'Failed to create business' });
    }
});
app.get('/businesses', async (_req, res) => {
    const businesses = await prisma.business.findMany({ orderBy: { createdAt: 'desc' } });
    return res.json({ businesses });
});
app.get('/businesses/:id', async (req, res) => {
    const business = await prisma.business.findUnique({ where: { id: req.params.id }, include: { products: true } });
    if (!business)
        return res.status(404).json({ error: 'Not found' });
    return res.json({ business });
});
app.get('/me/businesses', authMiddleware, async (req, res) => {
    const businesses = await prisma.business.findMany({ where: { ownerId: req.user.id } });
    return res.json({ businesses });
});
app.put('/businesses/:id', authMiddleware, async (req, res) => {
    const parsed = BusinessUpdateSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: 'Invalid input' });
    const b = await prisma.business.findUnique({ where: { id: req.params.id } });
    if (!b)
        return res.status(404).json({ error: 'Not found' });
    if (b.ownerId !== req.user.id)
        return res.status(403).json({ error: 'Forbidden' });
    const updated = await prisma.business.update({ where: { id: b.id }, data: parsed.data });
    return res.json({ business: updated });
});
app.delete('/businesses/:id', authMiddleware, async (req, res) => {
    const b = await prisma.business.findUnique({ where: { id: req.params.id } });
    if (!b)
        return res.status(404).json({ error: 'Not found' });
    if (b.ownerId !== req.user.id)
        return res.status(403).json({ error: 'Forbidden' });
    await prisma.product.deleteMany({ where: { businessId: b.id } });
    await prisma.business.delete({ where: { id: b.id } });
    return res.status(204).send();
});
// Product endpoints
const ProductCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    description: zod_1.z.string().max(1000).optional(),
    price: zod_1.z.number().positive(),
    imageUrl: zod_1.z.string().url().optional(),
});
const ProductUpdateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).optional(),
    description: zod_1.z.string().max(1000).optional(),
    price: zod_1.z.number().positive().optional(),
    imageUrl: zod_1.z.string().url().optional(),
});
app.post('/businesses/:businessId/products', authMiddleware, async (req, res) => {
    const parsed = ProductCreateSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: 'Invalid input' });
    const business = await prisma.business.findUnique({ where: { id: req.params.businessId } });
    if (!business)
        return res.status(404).json({ error: 'Business not found' });
    if (business.ownerId !== req.user.id)
        return res.status(403).json({ error: 'Forbidden' });
    const product = await prisma.product.create({
        data: { businessId: business.id, ...parsed.data },
    });
    return res.status(201).json({ product });
});
app.get('/businesses/:businessId/products', async (req, res) => {
    const products = await prisma.product.findMany({ where: { businessId: req.params.businessId }, orderBy: { createdAt: 'desc' } });
    return res.json({ products });
});
app.get('/products', async (_req, res) => {
    const products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' }, include: { business: true } });
    return res.json({ products });
});
app.put('/products/:id', authMiddleware, async (req, res) => {
    const parsed = ProductUpdateSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: 'Invalid input' });
    const product = await prisma.product.findUnique({ where: { id: req.params.id }, include: { business: true } });
    if (!product)
        return res.status(404).json({ error: 'Not found' });
    if (product.business.ownerId !== req.user.id)
        return res.status(403).json({ error: 'Forbidden' });
    const updated = await prisma.product.update({ where: { id: product.id }, data: parsed.data });
    return res.json({ product: updated });
});
app.delete('/products/:id', authMiddleware, async (req, res) => {
    const product = await prisma.product.findUnique({ where: { id: req.params.id }, include: { business: true } });
    if (!product)
        return res.status(404).json({ error: 'Not found' });
    if (product.business.ownerId !== req.user.id)
        return res.status(403).json({ error: 'Forbidden' });
    await prisma.product.delete({ where: { id: product.id } });
    return res.status(204).send();
});
const PORT = Number(process.env.API_PORT || 4000);
app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
});
