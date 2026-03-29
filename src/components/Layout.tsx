import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
}

export function Layout({ children }: Props) {
  return (
    <div className="lay-shell">
      <header className="lay-header">
        <div className="lay-inner">
          <Link to="/" className="lay-brand">
            <h1 className="lay-title">RICK & MORTY</h1>
          </Link>
        </div>
      </header>
      <main className="lay-main">{children}</main>
    </div>
  );
}
