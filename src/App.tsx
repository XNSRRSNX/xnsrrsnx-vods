import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { CHANNEL } from './config';
import Frontpage from './Frontpage';
import Navbar from './navbar/navbar';
import ErrorBoundary from './utils/ErrorBoundary';
import NotFound from './utils/NotFound';
import Vods from './vods/Vods';
import Watch from './vods/Watch';

function Layout() {
  return (
    <>
      <Navbar channel={CHANNEL} />
      <main className="relative mx-auto flex min-h-0 w-full flex-1 flex-col max-w-full">
        <Outlet />
      </main>
    </>
  );
}

export default function App() {
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col bg-dark">
      <BrowserRouter>
        <ErrorBoundary channel={CHANNEL}>
          <div className="flex min-h-0 flex-1 flex-col">
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Frontpage />} />
                <Route path="/vods" element={<Vods />} />
                <Route path="/watch/:videoId" element={<Watch />} />
                <Route path="*" element={<NotFound channel={CHANNEL} />} />
              </Route>
            </Routes>
          </div>
        </ErrorBoundary>
      </BrowserRouter>
    </div>
  );
}
