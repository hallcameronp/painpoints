import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export',
  transpilePackages: ['d3', 'internmap', 'robust-predicates'],
};

export default config;
