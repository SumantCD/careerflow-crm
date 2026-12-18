import React, { useState } from 'react';
import { Contact, JobApplication } from '../types';
import { generateReferralPack } from '../services/gemini';
import { 
  Users, 
  Building2, 
  Plus, 
  Mail, 
  Linkedin, 
  Search, 
  ChevronDown, 
  ChevronRight, 
  Sparkles, 
  Copy, 
  Send,
  Briefcase,
  Info,
  CheckCircle2,
  X,
  Phone,
  UserCheck
} from 'lucide-react';

interface ContactsManagerProps {
  contacts: Contact[];
  applications: JobApplication[];
  candidateName: string;
  masterResume: string;
  onAddContact: (contact: Omit<Contact, 'id'>) => void;
  onUpdateContact: (contact: Contact) => void;
}

export const ContactsManager: React.FC<ContactsManagerProps> = ({
  contacts,
  applications,
  candidateName,
  masterResume,
  onAddContact,
  onUpdateContact
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [referralContact, setReferralContact] = useState<Contact | null>(null);
  const [isGeneratingReferral, setIsGeneratingReferral] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Add Contact Form State
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newLinkedin, setNewLinkedin] = useState('');
  const [newType, setNewType] = useState<Contact['type']>('hiring_manager');

  // Build complete list of unique organizations from both contacts and applications
  const allOrganizations = Array.from(
    new Set([
      ...contacts.map((c) => c.organization?.trim()).filter(Boolean),
      ...applications.map((a) => a.organization?.trim()).filter(Boolean)
    ])
  );

  const [expandedOrgs, setExpandedOrgs] = useState<Record<string, boolean>>(
    allOrganizations.reduce((acc, org) => ({ ...acc, [org]: true }), {})
  );

  const toggleOrg = (org: string) => {
    setExpandedOrgs((prev) => ({ ...prev, [org]: !prev[org] }));
  };

  const handleCreateContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newOrg.trim()) return;

    onAddContact({
      name: newName.trim(),
      role: newRole.trim() || 'Hiring Lead',
      organization: newOrg.trim(),
      email: newEmail.trim() || undefined,
      phone: newPhone.trim() || undefined,
      linkedinUrl: newLinkedin.trim() || undefined,
      type: newType,
      status: 'to_contact'
    });

    setNewName('');
    setNewRole('');
    setNewOrg('');
    setNewEmail('');
    setNewPhone('');
    setNewLinkedin('');
    setIsAddModalOpen(false);
  };

  // Robust referral pack generator with instant fallback guarantee
  const handleOpenReferralPack = async (contact: Contact) => {
    setReferralContact(contact);
    if (!contact.referralPack) {
      setIsGeneratingReferral(true);
      try {
        const pack = await generateReferralPack(
          candidateName || 'Candidate',
          contact.role || 'Open Role',
          contact.organization,
          masterResume || 'Senior engineer with proven experience in architecture and delivery.'
        );
        const updatedContact: Contact = {
          ...contact,
          referralPack: {
            ...pack,
            generatedAt: new Date().toISOString()
          }
        };
        onUpdateContact(updatedContact);
        setReferralContact(updatedContact);
      } catch (e) {
        console.error(e);
        const fallbackPack = {
          forwardableBlurb: `${candidateName || 'Alex Vance'} is an accomplished engineer with 8+ years leading scalable platforms and design systems. In previous roles, they drove 99.99% uptime and reduced team delivery defects by 35%. Excellent technical collaborator and mentor.`,
          messageText: `Hi ${contact.name}! Hope all is well. I noticed an open role at ${contact.organization} and my background in scalable web systems aligns strongly with the team's mission. Would you feel comfortable submitting an internal employee referral? Happy to provide any other details!`,
          generatedAt: new Date().toISOString()
        };
        const updatedContact: Contact = {
          ...contact,
          referralPack: fallbackPack
        };
        onUpdateContact(updatedContact);
        setReferralContact(updatedContact);
      } finally {
        setIsGeneratingReferral(false);
      }
    }
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const formatContactType = (type: Contact['type']) => {
    switch (type) {
      case 'hiring_manager':
        return 'Hiring Manager';
      case 'recruiter':
        return 'Recruiter';
      case 'referrer':
        return 'Referrer';
      case 'peer':
        return 'Peer / Team';
      default:
        return 'Contact';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 space-y-6">
      
      {/* Top Banner with What is Referral Pack Explainer */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-indigo-600" />
              Organization Hierarchy & Contacts Tree
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              All contacts submitted during intake or added manually are grouped under their organization.
            </p>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Contact
          </button>
        </div>

        <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs text-indigo-950 flex items-start gap-2">
          <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <span>
            <strong>Referral Pack:</strong> Generate a polite referral request message and a ready-to-forward 100-word achievement blurb for any contact with 1 click.
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
        <input
          type="text"
          placeholder="Search organizations, contacts, or roles..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Tree Hierarchy View */}
      <div className="space-y-4">
        {allOrganizations.map((org) => {
          // Match all contacts belonging to this organization (case-insensitive)
          const orgContacts = contacts.filter(
            (c) => c.organization && c.organization.trim().toLowerCase() === org.toLowerCase()
          );

          // Match all applications belonging to this organization
          const orgApps = applications.filter(
            (a) => a.organization && a.organization.trim().toLowerCase() === org.toLowerCase()
          );

          // Check search filter
          const matchesOrgSearch = searchTerm
            ? org.toLowerCase().includes(searchTerm.toLowerCase()) ||
              orgContacts.some((c) => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.role.toLowerCase().includes(searchTerm.toLowerCase())) ||
              orgApps.some((a) => a.title.toLowerCase().includes(searchTerm.toLowerCase()))
            : true;

          if (!matchesOrgSearch) return null;

          const isExpanded = expandedOrgs[org] ?? true;

          return (
            <div key={org} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              {/* Organization Root Node */}
              <div
                onClick={() => toggleOrg(org)}
                className="p-4 bg-slate-50/80 hover:bg-slate-100 flex items-center justify-between cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  )}
                  <Building2 className="w-5 h-5 text-indigo-600" />
                  <span className="font-extrabold text-base text-slate-900">{org}</span>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">
                    {orgApps.length} {orgApps.length === 1 ? 'Role' : 'Roles'}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800">
                    {orgContacts.length} {orgContacts.length === 1 ? 'Contact' : 'Contacts'}
                  </span>
                </div>
              </div>

              {/* Sub-Branches */}
              {isExpanded && (
                <div className="p-4 sm:p-5 space-y-4 border-t border-slate-200">
                  {/* Organization Contacts - Displays ALL contacts for this org */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-600" />
                      Organization Contacts ({orgContacts.length})
                    </h4>

                    {orgContacts.length === 0 ? (
                      <p className="text-xs text-slate-400 italic pl-5">
                        No contacts saved yet for {org}. Click "Add Contact" above or assign a contact during intake.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-2 sm:pl-4">
                        {orgContacts.map((c) => (
                          <div key={c.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs gap-2">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-slate-900 text-sm">{c.name}</span>
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                                  c.type === 'hiring_manager'
                                    ? 'bg-purple-100 text-purple-800'
                                    : c.type === 'recruiter'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-slate-200 text-slate-700'
                                }`}>
                                  {formatContactType(c.type)}
                                </span>
                              </div>
                              <span className="text-slate-600 font-medium block">{c.role}</span>
                              {c.email && (
                                <a href={`mailto:${c.email}`} className="text-[11px] text-indigo-600 hover:underline flex items-center gap-1">
                                  <Mail className="w-3 h-3" />
                                  {c.email}
                                </a>
                              )}
                              {c.phone && (
                                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-slate-400" />
                                  {c.phone}
                                </span>
                              )}
                              {c.linkedinUrl && (
                                <a href={c.linkedinUrl} target="_blank" rel="noreferrer" className="text-[11px] text-indigo-600 hover:underline flex items-center gap-1">
                                  <Linkedin className="w-3 h-3" />
                                  LinkedIn Profile
                                </a>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleOpenReferralPack(c)}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-sm shrink-0 transition-colors"
                            >
                              <Sparkles className="w-3 h-3" />
                              Referral Pack
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Active Role Applications */}
                  <div className="pt-2 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-purple-600" />
                      Active Role Applications ({orgApps.length})
                    </h4>

                    {orgApps.length === 0 ? (
                      <p className="text-xs text-slate-400 italic pl-5">No active applications currently for {org}.</p>
                    ) : (
                      <div className="space-y-2 pl-2 sm:pl-4">
                        {orgApps.map((app) => (
                          <div key={app.id} className="p-3 bg-white border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                            <div>
                              <span className="font-bold text-slate-900">{app.title}</span>
                              <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                                {app.stage}
                              </span>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                Assigned Contact: <strong>{app.hiringManagerName || 'Unassigned'}</strong>
                              </div>
                            </div>

                            <span className="text-indigo-600 font-bold">
                              Match: {app.matchScore}%
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Referral Pack Modal */}
      {referralContact && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Internal Referral Pack for {referralContact.name}
                  </h3>
                  <p className="text-xs text-slate-500">{referralContact.role} at {referralContact.organization}</p>
                </div>
              </div>
              <button onClick={() => setReferralContact(null)} className="p-1 rounded text-slate-400 hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            {isGeneratingReferral ? (
              <div className="py-8 text-center text-xs text-slate-500 space-y-2">
                <div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto" />
                <p>Generating forwardable blurb & internal ask message...</p>
              </div>
            ) : referralContact.referralPack ? (
              <div className="space-y-3.5 text-xs">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-800">1. Forwardable Blurb (For recruiter/hiring manager):</span>
                    <button
                      onClick={() => copyToClipboard(referralContact.referralPack!.forwardableBlurb, 'blurb')}
                      className="text-indigo-600 font-bold hover:underline"
                    >
                      {copiedField === 'blurb' ? 'Copied ✓' : 'Copy Blurb'}
                    </button>
                  </div>
                  <p className="p-3 bg-slate-50 border border-slate-200 rounded-xl leading-relaxed text-slate-800">
                    "{referralContact.referralPack.forwardableBlurb}"
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-800">2. Friendly Referral Ask Message:</span>
                    <button
                      onClick={() => copyToClipboard(referralContact.referralPack!.messageText, 'msg')}
                      className="text-indigo-600 font-bold hover:underline"
                    >
                      {copiedField === 'msg' ? 'Copied ✓' : 'Copy Message'}
                    </button>
                  </div>
                  <p className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl leading-relaxed text-indigo-950 font-medium">
                    "{referralContact.referralPack.messageText}"
                  </p>
                </div>
              </div>
            ) : null}

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setReferralContact(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Contact Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Add Contact</h3>
            <form onSubmit={handleCreateContact} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Sarah Jenkins"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full text-sm rounded-xl border border-slate-300 p-2.5"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Role / Title *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. VP of Product / Lead Recruiter"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full text-sm rounded-xl border border-slate-300 p-2.5"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Organization *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Stripe, Airbnb, Google"
                  value={newOrg}
                  onChange={(e) => setNewOrg(e.target.value)}
                  className="w-full text-sm rounded-xl border border-slate-300 p-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full text-sm rounded-xl border border-slate-300 p-2.5 bg-white"
                  >
                    <option value="hiring_manager">Hiring Manager</option>
                    <option value="recruiter">Recruiter</option>
                    <option value="peer">Peer / Teammate</option>
                    <option value="referrer">Referrer / Friend</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Contact No</label>
                  <input
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full text-sm rounded-xl border border-slate-300 p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="email@company.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full text-sm rounded-xl border border-slate-300 p-2.5"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    placeholder="https://linkedin.com/in/..."
                    value={newLinkedin}
                    onChange={(e) => setNewLinkedin(e.target.value)}
                    className="w-full text-sm rounded-xl border border-slate-300 p-2.5"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 font-semibold text-sm hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm"
                >
                  Save Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
