import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileBottomNav from '../components/MobileBottomNav';

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f3f5f4]">
      <Navbar />
      <main className="flex-1 w-full max-w-5xl mx-auto sm:px-6 sm:py-6 pb-20 sm:pb-10">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav portal="public" />
    </div>
  );
}
