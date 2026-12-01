import { Outlet } from 'react-router-dom';

export default function PageContainer() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10">
      <Outlet />
    </div>
  );
}
