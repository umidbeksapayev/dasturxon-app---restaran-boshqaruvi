import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { Overlays } from '../ui';

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="min-h-screen lg:pl-20 xl:pl-64">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <Navbar onMenu={() => setOpen(true)} />
      <main key={pathname} className="mx-auto max-w-[1440px] space-y-5 p-4 pb-24 sm:p-6 sm:pb-24">
        <Outlet />
      </main>
      <Overlays />
    </div>
  );
}
