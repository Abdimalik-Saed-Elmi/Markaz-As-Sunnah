/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
      ignoreDuringBuilds: true, // This will disable ESLint during the build process
    },
  images: {
    domains: ['ui-avatars.com', 'res.cloudinary.com'], // Add the hostname here
  },
};

export default nextConfig;
