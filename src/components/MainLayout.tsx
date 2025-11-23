import { type ReactNode } from 'react';

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="main-layout">
      <header className="app-header">
        <h1>Stars Without Number: Faction Manager</h1>
      </header>
      <main className="app-main">{children}</main>
    </div>
  );
}

