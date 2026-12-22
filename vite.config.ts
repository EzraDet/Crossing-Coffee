import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const fileEnv = loadEnv(mode, process.cwd(), '');
  const getPublicEnv = (key: string): string =>
    (process.env[key] || fileEnv[key] || '').trim();

  return {
    envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
    define: {
      'process.env.SUPABASE_URL': JSON.stringify(getPublicEnv('SUPABASE_URL')),
      'process.env.VITE_SUPABASE_URL': JSON.stringify(getPublicEnv('VITE_SUPABASE_URL')),
      'process.env.NEXT_PUBLIC_SUPABASE_URL': JSON.stringify(getPublicEnv('NEXT_PUBLIC_SUPABASE_URL')),
      'process.env.SUPABASE_ANON_KEY': JSON.stringify(getPublicEnv('SUPABASE_ANON_KEY')),
      'process.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(getPublicEnv('VITE_SUPABASE_ANON_KEY')),
      'process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY': JSON.stringify(getPublicEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY')),
      'process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(
        getPublicEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY')
      ),
    },
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
