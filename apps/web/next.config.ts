import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@school-erp/shared'],
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      '@mui/material',
      '@mui/x-date-pickers',
      'recharts',
    ],
  },
};

export default nextConfig;
