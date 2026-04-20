import React from 'react';
import { Link } from 'react-router-dom';

export default function NavBar() {
  return (
    <nav className="bg-gray-800 text-white px-4 py-2 flex space-x-4">
      <Link to="/" className="hover:underline">Accueil</Link>
      <Link to="/patients" className="hover:underline">Patients</Link>
      <Link to="/invoices" className="hover:underline">Factures</Link>
      <Link to="/prestations" className="hover:underline">Prestations</Link>
      <Link to="/absences" className="hover:underline">Absences</Link>
    </nav>
  );
}
