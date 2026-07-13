const axios = require('axios');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const realm = process.env.QB_REALM_ID;
  const token = process.env.QB_ACCESS_TOKEN;

  if (!realm || !token) {
    return res.status(500).json({ error: 'Missing QB_REALM_ID or QB_ACCESS_TOKEN' });
  }

  const url = `https://sandbox-quickbooks.api.intuit.com/v3/company/${realm}/query`;

  try {
    const response = await axios.post(url, 'SELECT * FROM Customer', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        'Content-Type': 'application/text',
      },
    });

    res.status(200).json(response.data);
  } catch (err) {
    if (err.response) {
      return res.status(err.response.status).json(err.response.data);
    }
    return res.status(500).json({ error: err.message });
  }
};
