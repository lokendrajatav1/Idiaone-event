import React from 'react';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 min-h-[calc(100vh-14rem)]">
        {children}
      </main>
      <Footer />
    </>
  );
}
