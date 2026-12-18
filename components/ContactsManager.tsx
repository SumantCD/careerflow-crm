import React, { useState } from 'react';
import { Contact, JobApplication } from '../types';
import { Building2, Plus, Users, Search, ChevronDown, ChevronRight, Sparkles } from 'lucide-react';

interface ContactsManagerProps {
  contacts: Contact[];
  applications: JobApplication[];
  candidateName: string;
  masterResume: string;
  onAddContact: (contact: Omit<Contact, 'id'>) => void;
  onUpdateContact: (contact: Contact) => void;
}

export const ContactsManager: React.FC<ContactsManagerProps> = ({ contacts, applications, candidateName, masterResume, onAddContact, onUpdateContact }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const orgs = Array.from(new Set([...contacts.map(c => c.organization), ...applications.map(a => a.organization)]));

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 space-y-6">
      <div className="bg-white p-6 rounded-2xl border flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Organization Hierarchy & Contacts Tree</h2>
          <p className="text-xs text-slate-500 mt-1">Nested company tree grouping recruiters, referrers, and hiring leads</p>
        </div>
      </div>

      <div className="space-y-3">
        {orgs.map((org) => {
          const orgContacts = contacts.filter(c => c.organization.toLowerCase() === org.toLowerCase());
          return (
            <div key={org} className="bg-white border rounded-2xl p-4">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2"><Building2 className="w-4 h-4 text-indigo-600" /> {org}</h3>
              <div className="mt-2 space-y-1.5 pl-6">
                {orgContacts.map((c) => (
                  <div key={c.id} className="text-xs text-slate-700">{c.name} — {c.role} ({c.type})</div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};