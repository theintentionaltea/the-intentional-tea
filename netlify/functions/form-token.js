// form-token.js — hands a form its signed time-trap token (see netlify/lib/form-guard.js).
// GET only. The token is the issue time and an HMAC of it; it carries nothing about the visitor.
// /form-guard.js asks for one when a form comes into view, so pages nobody signs up on cost nothing.

const { issueToken, json } = require('../lib/form-guard');

exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') return json(405, { error: 'Method Not Allowed' });
  const token = issueToken();
  if (!token) {
    console.error(JSON.stringify({ guard: 'no-signing-key', form: 'form-token' }));
    return json(503, { error: 'Form is not set up' });
  }
  return json(200, { token });
};
