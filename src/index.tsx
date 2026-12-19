import { QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import 'simplebar-react/dist/simplebar.min.css';
import EnvironmentError from './utils/EnvironmentError';
import { queryClient } from './utils/queryClient';

const envChecks: Record<string, string | undefined> = {
  VITE_CHANNEL: import.meta.env.VITE_CHANNEL,
  VITE_YOUTUBE_API_KEY: import.meta.env.VITE_YOUTUBE_API_KEY,
  VITE_YOUTUBE_PLAYLIST_ID: import.meta.env.VITE_YOUTUBE_PLAYLIST_ID,
};

const missingVars = Object.entries(envChecks)
  .filter(([, value]) => !value)
  .map(([key]) => key);

const container = document.getElementById('root');
const root = createRoot(container!);

if (missingVars.length === 0) {
  root.render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
} else {
  root.render(<EnvironmentError missingVars={missingVars} />);
}
