
import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { base, baseSepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'Base Trading Arena',
  projectId: '0c0fb23eafad8370668288d0185d7c91',
  chains: [base, baseSepolia],
  ssr: false,
});