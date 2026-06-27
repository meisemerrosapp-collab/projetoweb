import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.meisemerros.app',
  appName: 'Mei Sem Erros',
  webDir: '.output/public', 
  server: {
    androidScheme: 'https'
  }
};

export default config;