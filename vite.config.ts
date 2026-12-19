import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
// The repository is published at https://<owner>.github.io/CnCpp/.
export default defineConfig({ base: '/CnCpp/', plugins: [react()], test: { environment: 'node' } });
