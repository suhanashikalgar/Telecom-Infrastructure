import './globals.css';
import React from 'react';
import { NavbarHeader } from '../components/NavbarHeader';
import { AppSidebar } from '../components/AppSidebar';

export const metadata = {
  title: 'TowerMind | Agentic AI Telecom Tower Infrastructure Platform',
  description: 'Production-grade AI application for Indian Telecom Tower Companies (Indus Towers, Bharti Infratel, ATC). Tower placement optimization, predictive maintenance, 5-10 year energy forecasting, spectrum management, and RAG compliance.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 min-h-screen flex flex-col font-sans">
        {/* Dynamic Top Operational Header with Role Switcher */}
        <NavbarHeader />

        <div className="flex flex-1 overflow-hidden">
          {/* Dynamic Role-Aware Sidebar */}
          <AppSidebar />

          {/* Main Content Area */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
