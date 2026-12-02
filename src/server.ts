import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareSync, hashSync } from 'bcryptjs';
import service from './service.mjs';
import { predictionModel } from './model/predict.js';
import * as pages from './pages.js';
import {
  clearSessionCookieHeader,
  decodeSession,
  encodeSession,
  parseCookies,
  sessionCookieHeader,
  type SessionData,
} from './session.js';

// The database client and the service configuration, read once at startup.
const { db } = service.load();
const orm = db.client.orm;
const input = service.input();
const SESSION_SECRET: string = input.sessionSecret.expose();

const staticRoot = fileURLToPath(new URL('./static/', import.meta.url));

interface Page {
  status: number;
  html: string;
}
interface FileResponse {
  status: number;
  body: Buffer;
  type: string;
}
interface Redirect {
  location: string;
}

interface Ctx {
  method: string;
  url: URL;
  session: SessionData;
  dirty: boolean;
  form: URLSearchParams;
}

function flash(ctx: Ctx, message: string, category = 'message'): void {
  ctx.session.flashes = [...(ctx.session.flashes ?? []), [category, message]];
  ctx.dirty = true;
}

function popFlashes(ctx: Ctx): pages.Flash[] {
  const flashes = ctx.session.flashes ?? [];
  if (flashes.length) {
    ctx.session.flashes = [];
    ctx.dirty = true;
  }
  return flashes;
}

function redirect(ctx: Ctx, location: string): Redirect {
  return { location };
}

const baseArgs = (ctx: Ctx) => ({
  endpoint: ctx.url.pathname,
  loggedIn: ctx.session.username !== undefined,
  flashes: popFlashes(ctx),
});

function loginRequired(ctx: Ctx): Redirect | null {
  if (ctx.session.username === undefined) {
    flash(ctx, 'You need to login first!', 'danger');
    return redirect(ctx, '/login');
  }
  return null;
}

function home(ctx: Ctx): Page {
  return { status: 200, html: pages.homePage(baseArgs(ctx)) };
}

function registerPage(ctx: Ctx, form?: {
  username: pages.FieldArgs;
  email: pages.FieldArgs;
  password: pages.FieldArgs;
  confirmPassword: pages.FieldArgs;
}): Page {
  return {
    status: 200,
    html: pages.registerPage({
      ...baseArgs(ctx),
      form: form ?? {
        username: { errors: [] },
        email: { errors: [] },
        password: { errors: [] },
        confirmPassword: { errors: [] },
      },
    }),
  };
}

function loginPage(
  ctx: Ctx,
  form?: { username: pages.FieldArgs; password: pages.FieldArgs },
): Page {
  return {
    status: 200,
    html: pages.loginPage({
      ...baseArgs(ctx),
      form: form ?? { username: { errors: [] }, password: { errors: [] } },
    }),
  };
}

const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function registerPost(ctx: Ctx): Promise<Page | Redirect> {
  const username = ctx.form.get('username') ?? '';
  const email = ctx.form.get('email') ?? '';
  const password = ctx.form.get('password') ?? '';
  const confirmPassword = ctx.form.get('confirm_password') ?? '';

  const usernameErrors: string[] = [];
  const emailErrors: string[] = [];
  const passwordErrors: string[] = [];
  const confirmPasswordErrors: string[] = [];
  if (!username) usernameErrors.push('Username cannot be empty');
  else if (username.length < 6)
    usernameErrors.push('Username should be at least 6 characters long');
  if (!email) emailErrors.push('Email cannot be empty');
  else if (!emailPattern.test(email)) emailErrors.push('Invalid email address');
  if (!password) passwordErrors.push('Password cannot be empty');
  else if (password.length < 8)
    passwordErrors.push('Password must be at least 8 characters long');
  if (!confirmPassword) confirmPasswordErrors.push('This filed cannot be empty');
  else if (confirmPassword !== password)
    confirmPasswordErrors.push('Passwords must match each other');

  if (
    usernameErrors.length ||
    emailErrors.length ||
    passwordErrors.length ||
    confirmPasswordErrors.length
  ) {
    return Promise.resolve(
      registerPage(ctx, {
        username: { value: username, errors: usernameErrors },
        email: { value: email, errors: emailErrors },
        password: { value: password, errors: passwordErrors },
        confirmPassword: { value: confirmPassword, errors: confirmPasswordErrors },
      }),
    );
  }
  return registerValid(ctx, username, email, password);
}

async function registerValid(
  ctx: Ctx,
  username: string,
  email: string,
  password: string,
): Promise<Page | Redirect> {
  const existingUser = await orm.public.User
    .where((u) => u.username.eq(username))
    .first();
  if (existingUser) {
    flash(ctx, 'You already have an account. Please log in.', 'warning');
    return redirect(ctx, '/login');
  }
  const hashedPassword = hashSync(password, 12);
  await orm.public.User.create({ username, password: hashedPassword, email });
  flash(ctx, 'Register Successfull');
  return redirect(ctx, '/login');
}

function loginPost(ctx: Ctx): Promise<Page | Redirect> {
  const username = ctx.form.get('username') ?? '';
  const password = ctx.form.get('password') ?? '';

  const usernameErrors: string[] = [];
  const passwordErrors: string[] = [];
  if (!username) usernameErrors.push('Username cannot be empty');
  if (!password) passwordErrors.push('Password cannot be empty');
  if (usernameErrors.length || passwordErrors.length) {
    return Promise.resolve(
      loginPage(ctx, {
        username: { value: username, errors: usernameErrors },
        password: { value: password, errors: passwordErrors },
      }),
    );
  }
  return loginValid(ctx, username, password);
}

async function loginValid(
  ctx: Ctx,
  username: string,
  password: string,
): Promise<Page | Redirect> {
  const userCheck = await orm.public.User
    .where((u) => u.username.eq(username))
    .first();
  if (!userCheck) {
    flash(ctx, 'This username is not registered. Please Register.', 'warning');
    return redirect(ctx, '/login');
  }
  if (compareSync(password, userCheck.password)) {
    ctx.session.username = username;
    ctx.dirty = true;
    flash(ctx, 'Login successful!', 'success');
    return redirect(ctx, '/input');
  } else {
    flash(ctx, 'Login failed. Please check your username and password.', 'danger');
    return redirect(ctx, '/login');
  }
}

async function currentUser(ctx: Ctx) {
  const user = await orm.public.User
    .where((u) => u.username.eq(ctx.session.username ?? ''))
    .first();
  if (!user) throw new Error('user disappeared');
  return user;
}

async function inputPage(ctx: Ctx): Promise<Page | Redirect> {
  if (ctx.method === 'POST') {
    const sex = ctx.form.get('sex');
    const age = ctx.form.get('age');
    const pclass = ctx.form.get('pclass');
    const embarked = ctx.form.get('embarked');

    if (!sex || !age || !pclass || !embarked) {
      flash(ctx, 'Missing data! Please fill out all fields.', 'warning');
      return { status: 400, html: pages.errorPage({ ...baseArgs(ctx), error: 400 }) };
    }

    const predictedClass = predictionModel(pclass, sex, age, embarked);
    const predictResult = predictedClass === 1 ? 'Survived' : 'Not Survived';

    const user = await currentUser(ctx);
    await orm.public.Prediction.create({
      userId: user.id,
      pclass: parseInt(pclass, 10),
      sex,
      age: parseInt(age, 10),
      embarked,
      predictionResult: predictResult,
    });
    return { status: 200, html: pages.resultPage({ ...baseArgs(ctx), predictedClass }) };
  }
  return { status: 200, html: pages.inputPage(baseArgs(ctx)) };
}

async function historyPage(ctx: Ctx): Promise<Page> {
  const user = await currentUser(ctx);
  const predictions = await orm.public.Prediction
    .where((p) => p.userId.eq(user.id))
    .orderBy((p) => p.id.asc())
    .all();
  return {
    status: 200,
    html: pages.historyPage({
      ...baseArgs(ctx),
      predictions: predictions.map((p) => ({
        sex: p.sex,
        age: p.age,
        pclass: p.pclass,
        embarked: p.embarked,
        predictionResult: p.predictionResult,
      })),
    }),
  };
}

async function profilePage(ctx: Ctx): Promise<Page> {
  const user = await currentUser(ctx);
  return {
    status: 200,
    html: pages.profilePage({
      ...baseArgs(ctx),
      user: { username: user.username, email: user.email },
    }),
  };
}

function logout(ctx: Ctx): Redirect {
  ctx.session = {};
  ctx.dirty = true;
  flash(ctx, 'You are logged out', 'success');
  return redirect(ctx, '/');
}

const contentTypes: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.map': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
};

async function serveStatic(pathname: string): Promise<FileResponse | null> {
  const relative = decodeURIComponent(pathname.slice('/static/'.length));
  const resolved = join(staticRoot, normalize(relative));
  if (!resolved.startsWith(staticRoot.endsWith(sep) ? staticRoot : staticRoot + sep)) {
    return null;
  }
  try {
    const data = await readFile(resolved);
    const type = contentTypes[extname(resolved).toLowerCase()] ?? 'application/octet-stream';
    return { status: 200, body: data, type };
  } catch {
    return null;
  }
}

async function dispatch(ctx: Ctx): Promise<Page | FileResponse | Redirect> {
  const pathname = ctx.url.pathname;
  if (pathname === '/' && ctx.method === 'GET') return home(ctx);
  if (pathname === '/register') {
    if (ctx.method === 'POST') return registerPost(ctx);
    return registerPage(ctx);
  }
  if (pathname === '/login') {
    if (ctx.method === 'POST') return loginPost(ctx);
    return loginPage(ctx);
  }
  if (pathname === '/logout' && ctx.method === 'GET') return logout(ctx);
  if (pathname === '/input') {
    const gate = loginRequired(ctx);
    if (gate) return gate;
    return inputPage(ctx);
  }
  if (pathname === '/history' && ctx.method === 'GET') {
    const gate = loginRequired(ctx);
    if (gate) return gate;
    return historyPage(ctx);
  }
  if (pathname === '/profile' && ctx.method === 'GET') {
    const gate = loginRequired(ctx);
    if (gate) return gate;
    return profilePage(ctx);
  }
  if (pathname === '/error' && ctx.method === 'GET') {
    return { status: 200, html: pages.errorPage({ ...baseArgs(ctx), error: 500 }) };
  }
  if (pathname.startsWith('/static/')) {
    const file = await serveStatic(pathname);
    if (file) return file;
  }
  return { status: 404, html: pages.errorPage({ ...baseArgs(ctx), error: 404 }) };
}

async function handle(
  req: import('node:http').IncomingMessage,
  res: import('node:http').ServerResponse,
): Promise<void> {
  const method = (req.method ?? 'GET').toUpperCase();
  const url = new URL(req.url ?? '/', 'http://localhost');
  const cookies = parseCookies(req.headers.cookie);
  const session = decodeSession(cookies['session'], SESSION_SECRET);

  let body = '';
  if (method === 'POST') {
    body = await new Promise<string>((resolve, reject) => {
      req.setEncoding('utf8');
      req.on('data', (chunk) => (body += chunk));
      req.on('end', () => resolve(body));
      req.on('error', reject);
    });
  }

  const ctx: Ctx = {
    method,
    url,
    session,
    dirty: false,
    form: new URLSearchParams(body),
  };

  let result: Page | FileResponse | Redirect;
  try {
    result = await dispatch(ctx);
  } catch (error) {
    console.error(error);
    result = {
      status: 500,
      html: pages.errorPage({ ...baseArgs(ctx), error: 500 }),
    };
  }

  if ('location' in result) {
    res.writeHead(302, {
      Location: result.location,
      'Set-Cookie': ctx.dirty
        ? sessionCookieHeader(encodeSession(ctx.session, SESSION_SECRET))
        : undefined,
    });
    res.end();
    return;
  }

  if ('body' in result) {
    res.writeHead(result.status, {
      'Content-Type': result.type,
      'Content-Length': result.body.length,
    });
    res.end(result.body);
    return;
  }

  const headers: Record<string, string> = { 'Content-Type': 'text/html; charset=utf-8' };
  if (ctx.dirty) {
    headers['Set-Cookie'] = sessionCookieHeader(
      encodeSession(ctx.session, SESSION_SECRET),
    );
  }
  res.writeHead(result.status, headers);
  res.end(result.html);
}

process.on('uncaughtException', (error) => console.error(error));
process.on('unhandledRejection', (error) => console.error(error));

const server = createServer((req, res) => {
  handle(req, res).catch((error) => {
    console.error(error);
    res.writeHead(500);
    res.end();
  });
});

const port = service.port();
server.listen(port, '0.0.0.0', () => {
  console.log(`SurvivalReveal listening on 0.0.0.0:${port}`);
});
