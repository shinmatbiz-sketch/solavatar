import type { NextConfig } from 'next';

const ACTION_CORS_HEADER_LIST = [
  { key: 'Access-Control-Allow-Origin', value: '*' },
  { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,OPTIONS' },
  {
    key: 'Access-Control-Allow-Headers',
    value:
      'Content-Type, Authorization, Content-Encoding, Accept-Encoding, X-Accept-Action-Version, X-Accept-Blockchain-Ids',
  },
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
        headers: ACTION_CORS_HEADER_LIST,
      },
      {
        source: '/api/actions/:path*',
        headers: ACTION_CORS_HEADER_LIST,
      },
    ];
  },
};

export default nextConfig;
