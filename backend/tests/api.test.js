const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
process.env.MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/skillswap_test';

const app = require('../server');
const User = require('../models/User');
const Skill = require('../models/Skill');
const SwapRequest = require('../models/SwapRequest');
const Feedback = require('../models/Feedback');

let server;
let baseUrl;

const request = async (path, { method = 'GET', body, token, cookie } = {}) => {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cookie) headers.Cookie = cookie;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const data = await res.json().catch(() => ({}));
  const setCookieHeader = res.headers.get('set-cookie');
  return { status: res.status, data, setCookie: setCookieHeader };
};

test.before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([
    User.deleteMany({}),
    Skill.deleteMany({}),
    SwapRequest.deleteMany({}),
    Feedback.deleteMany({}),
  ]);

  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

test.after(async () => {
  await Promise.all([
    User.deleteMany({}),
    Skill.deleteMany({}),
    SwapRequest.deleteMany({}),
    Feedback.deleteMany({}),
  ]);
  await mongoose.disconnect();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('allows same-origin API requests and rejects unconfigured origins', async () => {
  const origin = new URL(baseUrl).origin;
  const sameOriginResponse = await fetch(`${baseUrl}/health`, {
    headers: { Origin: origin },
  });
  assert.equal(sameOriginResponse.status, 200);
  assert.equal(sameOriginResponse.headers.get('access-control-allow-origin'), origin);

  const crossOriginResponse = await fetch(`${baseUrl}/health`, {
    headers: { Origin: 'https://untrusted.example' },
  });
  assert.equal(crossOriginResponse.status, 500);
  assert.equal((await crossOriginResponse.json()).message, 'CORS origin not allowed');
});

test('Complete SkillSwap end-to-end peer exchange and RBAC verification', async () => {
  // 1. User A registers
  const regA = await request('/auth/register', {
    method: 'POST',
    body: {
      name: 'Rahul Test',
      email: 'rahul.test@skillswap.edu',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    },
  });
  assert.equal(regA.status, 201);
  assert.ok(regA.data.data.accessToken);
  assert.ok(regA.setCookie?.includes('refreshToken='));
  const tokenA = regA.data.data.accessToken;
  const userA = regA.data.data.user;
  const cookieA = regA.setCookie.split(';')[0];

  // 2. User B registers
  const regB = await request('/auth/register', {
    method: 'POST',
    body: {
      name: 'Priya Test',
      email: 'priya.test@skillswap.edu',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    },
  });
  assert.equal(regB.status, 201);
  const tokenB = regB.data.data.accessToken;
  const userB = regB.data.data.user;

  // 3. Both add their offered and wanted skills
  const updateA = await request('/users/me', {
    method: 'PUT',
    token: tokenA,
    body: {
      bio: 'CS student offering Python',
      college: 'IIIT Hyderabad',
      skillsOffered: ['Python'],
      skillsWanted: ['React'],
      availability: 'Weekends',
    },
  });
  assert.equal(updateA.status, 200);
  assert.deepEqual(updateA.data.data.user.skillsOffered, ['Python']);

  const updateB = await request('/users/me', {
    method: 'PUT',
    token: tokenB,
    body: {
      bio: 'Frontend builder offering React',
      college: 'NIT Surathkal',
      skillsOffered: ['React'],
      skillsWanted: ['python'],
      availability: 'Evenings',
    },
  });
  assert.equal(updateB.status, 200);

  // 4. Perfect Match algorithm finds them reciprocally (and excludes self)
  const matchesA = await request('/matches/perfect', { token: tokenA });
  assert.equal(matchesA.status, 200);
  assert.equal(matchesA.data.data.matches.length, 1);
  assert.equal(matchesA.data.data.matches[0].user._id, userB._id);
  assert.deepEqual(matchesA.data.data.matches[0].theyCanTeachYou, ['React']);
  assert.deepEqual(matchesA.data.data.matches[0].theyWantFromYou, ['Python']);

  const matchesB = await request('/matches/perfect', { token: tokenB });
  assert.equal(matchesB.status, 200);
  assert.equal(matchesB.data.data.matches.length, 1);
  assert.equal(matchesB.data.data.matches[0].user._id, userA._id);

  // Search works via real MongoDB query
  const searchA = await request('/users/search?offered=React', { token: tokenA });
  assert.equal(searchA.status, 200);
  assert.equal(searchA.data.data.users.length, 1);
  assert.equal(searchA.data.data.users[0]._id, userB._id);

  // 5. User A sends a swap request
  const createSwap = await request('/swaps', {
    method: 'POST',
    token: tokenA,
    body: {
      receiverId: userB._id,
      skillsOfferedBySender: ['Python'],
      skillsOfferedByReceiver: ['React'],
      message: 'Let us trade 1-hour sessions this Saturday.',
    },
  });
  assert.equal(createSwap.status, 201);
  const swapId = createSwap.data.data.swap._id;
  assert.equal(createSwap.data.data.swap.status, 'Pending');

  // Duplicate pending request is blocked
  const dupSwap = await request('/swaps', {
    method: 'POST',
    token: tokenA,
    body: {
      receiverId: userB._id,
      skillsOfferedBySender: ['python'],
      skillsOfferedByReceiver: ['react'],
    },
  });
  assert.equal(dupSwap.status, 409);

  // Unauthorized sender cannot accept their own sent request
  const selfAccept = await request(`/swaps/${swapId}/accept`, {
    method: 'PATCH',
    token: tokenA,
  });
  assert.equal(selfAccept.status, 403);

  // 6. User B accepts it
  const acceptSwap = await request(`/swaps/${swapId}/accept`, {
    method: 'PATCH',
    token: tokenB,
  });
  assert.equal(acceptSwap.status, 200);
  assert.equal(acceptSwap.data.data.swap.status, 'Accepted');

  // 7. Both complete the swap
  const completeA = await request(`/swaps/${swapId}/complete`, {
    method: 'PATCH',
    token: tokenA,
  });
  assert.equal(completeA.status, 200);
  assert.equal(completeA.data.data.swap.status, 'Completed');

  const completeB = await request(`/swaps/${swapId}/complete`, {
    method: 'PATCH',
    token: tokenB,
  });
  assert.equal(completeB.status, 200);
  assert.equal(completeB.data.data.swap.status, 'Completed');
  assert.equal(completeB.data.data.swap.completedBy.length, 2);

  // 8. Both submit feedback
  const fbA = await request('/feedback', {
    method: 'POST',
    token: tokenA,
    body: {
      swapRequestId: swapId,
      rating: 5,
      comment: 'Priya explained React hooks and state clearly!',
    },
  });
  assert.equal(fbA.status, 201);

  const fbB = await request('/feedback', {
    method: 'POST',
    token: tokenB,
    body: {
      swapRequestId: swapId,
      rating: 4,
      comment: 'Rahul walked through Python data structures patiently.',
    },
  });
  assert.equal(fbB.status, 201);

  // Duplicate feedback is rejected
  const dupFb = await request('/feedback', {
    method: 'POST',
    token: tokenA,
    body: {
      swapRequestId: swapId,
      rating: 5,
      comment: 'Trying to submit twice',
    },
  });
  assert.equal(dupFb.status, 409);

  // 9. Feedback appears on their profiles
  const profileB = await request(`/users/${userB._id}`, { token: tokenA });
  assert.equal(profileB.status, 200);
  assert.equal(profileB.data.data.user.averageRating, 5);
  assert.equal(profileB.data.data.reviews.length, 1);

  const profileA = await request(`/users/${userA._id}`, { token: tokenB });
  assert.equal(profileA.status, 200);
  assert.equal(profileA.data.data.user.averageRating, 4);
  assert.equal(profileA.data.data.reviews.length, 1);

  // 10. Normal student cannot access admin APIs
  const adminStatsDenied = await request('/admin/stats', { token: tokenA });
  assert.equal(adminStatsDenied.status, 403);

  const adminUsersDenied = await request('/admin/users', { token: tokenA });
  assert.equal(adminUsersDenied.status, 403);

  const adminDeleteDenied = await request(`/admin/users/${userB._id}`, {
    method: 'DELETE',
    token: tokenA,
  });
  assert.equal(adminDeleteDenied.status, 403);

  // Admin role can access admin APIs
  await User.findByIdAndUpdate(userA._id, { role: 'admin' });
  const adminStatsOk = await request('/admin/stats', { token: tokenA });
  assert.equal(adminStatsOk.status, 200);
  assert.equal(adminStatsOk.data.data.totalUsers, 2);
  assert.equal(adminStatsOk.data.data.completedSwaps, 1);

  // 11. Refresh token rotation & logout
  const refreshed = await request('/auth/refresh', {
    method: 'POST',
    cookie: cookieA,
  });
  assert.equal(refreshed.status, 200);
  assert.ok(refreshed.data.data.accessToken);
  const rotatedCookie = refreshed.setCookie.split(';')[0];

  const logoutRes = await request('/auth/logout', {
    method: 'POST',
    cookie: rotatedCookie,
  });
  assert.equal(logoutRes.status, 200);

  const afterLogoutRefresh = await request('/auth/refresh', {
    method: 'POST',
    cookie: rotatedCookie,
  });
  assert.equal(afterLogoutRefresh.status, 401);
});
