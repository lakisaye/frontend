import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import logo from '@/public/logo.png';

/**
 * Pied de page sobre du réseau social développeur Sangisa.
 */
export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Image src={logo} alt="Sangisa" className="h-6 w-auto object-contain" />
          <span className="text-xs text-slate-500">
            Réseau social des développeurs et vitrine communautaire d&apos;API
          </span>
        </div>

        <nav
          aria-label="Liens de pied de page"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600"
        >
          <Link href="/home" className="whitespace-nowrap hover:text-slate-900">
            Accueil
          </Link>
          <Link href="/explore" className="whitespace-nowrap hover:text-slate-900">
            Explorer les API
          </Link>
          <Link href="/community" className="whitespace-nowrap hover:text-slate-900">
            Communauté
          </Link>
          <Link href="/projects" className="whitespace-nowrap hover:text-slate-900">
            Projets
          </Link>
          <Link href="/profile" className="whitespace-nowrap hover:text-slate-900">
            Mon espace
          </Link>
          <Link href="/login" className="whitespace-nowrap text-blue-700 hover:underline">
            Connexion
          </Link>
          <Link href="/register" className="whitespace-nowrap hover:text-slate-900">
            Inscription
          </Link>
        </nav>

        <p className="text-xs text-slate-400 tabular-nums">
          © 2026 Sangisa. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}
