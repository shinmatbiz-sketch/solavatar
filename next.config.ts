import type { NextConfig } from 'next';

const ACTION_CORS_BASE_HEADERS = [
  { key: 'Access-Control-Allow-Origin', value: '*' },
  { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,OPTIONS' },
  {
    key: 'Access-Control-Allow-Headers',
    value:
      'Content-Type, Authorization, Content-Encoding, Accept-Encoding, X-Accept-Action-Version, X-Accept-Blockchain-Ids',
  },
];

const ACTIONS_JSON_HEADERS = [
  ...ACTION_CORS_BASE_HEADERS,
  { key: 'X-Action-Version', value: '2.2.1' },
];

const TOKEN_CHECK_ACTION_HEADERS = [
  ...ACTION_CORS_BASE_HEADERS,
  { key: 'X-Action-Version', value: '2.2.1' },
  {
    key: 'X-Blockchain-Ids',
    value: 'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp',
  },
];

const QUIZ_ACTION_HEADERS = [
  ...ACTION_CORS_BASE_HEADERS,
  { key: 'X-Action-Version', value: '2.1.3' },
  {
    key: 'X-Blockchain-Ids',
    value: 'solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1',
  },
];

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  async headers() {
    return [
      {
        source: '/actions.json',
        headers: ACTIONS_JSON_HEADERS,
      },
      {
        source: '/api/actions/check',
        headers: TOKEN_CHECK_ACTION_HEADERS,
      },
      {
        source: '/api/actions/check/:path*',
        headers: TOKEN_CHECK_ACTION_HEADERS,
      },
      {
        source: '/api/actions/case/:path*',
        headers: QUIZ_ACTION_HEADERS,
      },
    ];
  },
};

export default nextConfig;
