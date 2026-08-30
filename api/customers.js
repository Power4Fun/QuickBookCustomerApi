require('dotenv').config();
const axios = require('axios');

const QB_REALM_ID = process.env.QB_REALM_ID;
let QB_ACCESS_TOKEN = process.env.QB_ACCESS_TOKEN;
let QB_REFRESH_TOKEN = process.env.QB_REFRESH_TOKEN;
const QB_CLIENT_ID = process.env.QB_CLIENT_ID;
const QB_CLIENT_SECRET = process.env.QB_CLIENT_SECRET;

async function refreshAccessToken() {
  if (!QB_REFRESH_TOKEN || !QB_CLIENT_ID || !QB_CLIENT_SECRET) {
    throw new Error('Missing refresh token or client credentials for token refresh');
  }

  const qs = new URLSearchParams();
  qs.append('grant_type', 'refresh_token');
  qs.append('refresh_token', QB_REFRESH_TOKEN);

  const basic = Buffer.from(`${QB_CLIENT_ID}:${QB_CLIENT_SECRET}`).toString('base64');

  const resp = await axios.post('https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer', qs.toString(), {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${basic}`,
      Accept: 'application/json'
    }
  });

  // Update in-memory tokens. Persist the new refresh token server-side for production.
  QB_ACCESS_TOKEN = resp.data.access_token || resp.data.accessToken || QB_ACCESS_TOKEN;
  QB_REFRESH_TOKEN = resp.data.refresh_token || QB_REFRESH_TOKEN;

  return resp.data;
}

module.exports = async function handler(req, res) {
  if (!QB_REALM_ID) return res.status(500).json({ error: 'QB_REALM_ID not set in environment' });

  const query = "SELECT * FROM Customer As cust WHERE cust.Active = true";
  const url = `https://sandbox-quickbooks.api.intuit.com/v3/company/${QB_REALM_ID}/query`;

  async function runQuery(accessToken) {
    return axios.post(
      url,
      query,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
          'Content-Type': 'application/text'
        },
        timeout: 15000
      }
    );
  }

  try {
    if (!QB_ACCESS_TOKEN) console.warn('QB_ACCESS_TOKEN missing; request may fail');

    try {
      const response = await runQuery(QB_ACCESS_TOKEN);
      return res.status(200).json(response.data);
    } catch (err) {
      // If token expired or unauthorized, try refresh and retry once
      const status = err && err.response && err.response.status;
      if ((status === 401 || status === 403) && QB_REFRESH_TOKEN) {
        console.log('Access token expired or unauthorized. Attempting refresh...');
        try {
          await refreshAccessToken();
          const retryResp = await runQuery(QB_ACCESS_TOKEN);
          return res.status(200).json(retryResp.data);
        } catch (refreshErr) {
          console.error('Token refresh or retry failed:', refreshErr.message || refreshErr);
          if (refreshErr.response) {
            return res.status(refreshErr.response.status).json(refreshErr.response.data);
          }
          return res.status(500).json({ error: refreshErr.message || 'refresh failed' });
        }
      }

      // Other errors
      console.error('QB query error:', err.message || err);
      if (err.response) {
        return res.status(err.response.status).json(err.response.data);
      }
      return res.status(500).json({ error: err.message || String(err) });
    }

  } catch (topErr) {
    console.error('Unexpected error:', topErr.message || topErr);
    return res.status(500).json({ error: topErr.message || 'unexpected error' });
  }
};
