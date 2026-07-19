import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 注意：不要在此写死 server.port。
// Vite 默认转发 CLI 的 --host / --port 参数，保证 `npm run dev -- --port 7100` 可用。
export default defineConfig({
  plugins: [react()],
  server: {
    strictPort: false, // 端口被占用时自动换端口，避免启动失败
    // 允许通过 Cloudflare 临时隧道域名访问 dev server（公网分享备用通道）
    allowedHosts: ['.trycloudflare.com'],
  },
});
