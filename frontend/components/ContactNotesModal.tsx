import React, { useState } from 'react';
import { JobApplication, Contact, ContactNote } from '../types';
import { X, MessageSquare, Plus, Trash2, Edit3, Check, UserCheck, Building2, Mail, Linkedin, ArrowLeft } from 'lucide-react';

interface ContactNotesModalProps {
  job: JobApplication;
  contacts: Contact[];
  onClose: () => void;
  onBackToStageTile?: () => void;
  onSaveJobNotes: (jobId: string, updatedNotes: ContactNote[]) => void;
  onUpdateContactNotes: (contactId: string, updatedNotes: ContactNote[]) => void;
  onLinkContactToJob: (jobId: string, contactId: string) => void;
}

export const ContactNotesModal: React.FC<ContactNotesModalProps> = ({
  job,
  contacts,
  onClose,
  onBackToStageTile,
  onSaveJobNotes,
  onUpdateContactNotes,
  onLinkContactToJob
}) => {
  const [selectedContactId, setSelectedContactId] = useState(
    job.associatedContactId || job.hiringManagerId || ''
  );

  const activeContact = contacts.find((c) => c.id === selectedContactId);
  const [notes, setNotes] = useState<ContactNote[]>(
    activeContact?.notesList || job.contactNotes || []
  );
  const [newNoteText, setNewNoteText] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const handleAddNote = () => {
    if (!newNoteText.trim()) return;
    const newNote: ContactNote = {
      id: `note-${Date.now()}`,
      text: newNoteText.trim(),
      createdAt: new Date().toISOString()
    };
    const updated = [newNote, ...notes];
    setNotes(updated);
    setNewNoteText('');

    // Persist
    onSaveJobNotes(job.id, updated);
    if (activeContact) {
      onUpdateContactNotes(activeContact.id, updated);
    }
  };

  const handleDeleteNote = (noteId: string) => {
    const updated = notes.filter((n) => n.id !== noteId);
    setNotes(updated);
    onSaveJobNotes(job.id, updated);
    if (activeContact) {
      onUpdateContactNotes(activeContact.id, updated);
    }
  };

  const handleSaveEdit = (noteId: string) => {
    if (!editingText.trim()) return;
    const updated = notes.map((n) => (n.id === noteId ? { ...n, text: editingText.trim() } : n));
    setNotes(updated);
    setEditingNoteId(null);
    setEditingText('');

    onSaveJobNotes(job.id, updated);
    if (activeContact) {
      onUpdateContactNotes(activeContact.id, updated);
    }
  };

  const handleContactChange = (contactId: string) => {
    setSelectedContactId(contactId);
    onLinkContactToJob(job.id, contactId);
    const chosen = contacts.find((c) => c.id === contactId);
    if (chosen && chosen.notesList) {
      setNotes(chosen.notesList);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-200 max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-3">
            {onBackToStageTile && (
              <button
                type="button"
                onClick={onBackToStageTile}
                className="p-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors shadow-sm"
                title="Back to Role Stage Tile"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Contact & Interaction Notes
                </h3>
                <p className="text-xs text-slate-500">
                  {job.title} at <strong>{job.organization}</strong>
                </p>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contact Selector */}
        <div className="my-4 p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <label className="text-xs font-bold text-slate-700 block">
            Associated Point of Contact
          </label>
          <select
            value={selectedContactId}
            onChange={(e) => handleContactChange(e.target.value)}
            className="w-full text-xs font-semibold p-2.5 rounded-lg border border-slate-300 bg-white"
          >
            <option value="">-- Unassigned / Custom Role Lead --</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.role} @ {c.organization} - {c.type})
              </option>
            ))}
          </select>

          {activeContact && (
            <div className="flex items-center gap-3 text-xs text-slate-600 pt-1">
              {activeContact.email && (
                <a href={`mailto:${activeContact.email}`} className="flex items-center gap-1 text-indigo-600 hover:underline">
                  <Mail className="w-3 h-3" /> {activeContact.email}
                </a>
              )}
              {activeContact.linkedinUrl && (
                <a href={activeContact.linkedinUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-indigo-600 hover:underline">
                  <Linkedin className="w-3 h-3" /> LinkedIn Profile
                </a>
              )}
            </div>
          )}
        </div>

        {/* Add Note Input */}
        <div className="space-y-2 mb-4">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Add Interaction Update Note
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. Sent message about distributed cache scale; waiting for reply..."
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddNote();
                }
              }}
              className="flex-1 text-xs p-2.5 rounded-xl border border-slate-300 bg-white"
            />
            <button
              onClick={handleAddNote}
              disabled={!newNoteText.trim()}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold disabled:opacity-50 flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </div>

        {/* Notes List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {notes.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-xl">
              No notes logged for this contact yet. Add interaction updates above.
            </div>
          ) : (
            notes.map((note) => (
              <div key={note.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <span>{new Date(note.createdAt).toLocaleString()}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingNoteId(note.id);
                        setEditingText(note.text);
                      }}
                      className="text-slate-500 hover:text-indigo-600"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteNote(note.id)}
                      className="text-slate-500 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {editingNoteId === note.id ? (
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="flex-1 p-1.5 text-xs rounded border bg-white"
                    />
                    <button
                      onClick={() => handleSaveEdit(note.id)}
                      className="px-2.5 py-1 bg-emerald-600 text-white rounded text-xs font-bold"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <p className="text-slate-800 leading-relaxed font-medium">{note.text}</p>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 mt-3 border-t flex items-center justify-between">
          <div>
            {onBackToStageTile && (
              <button
                type="button"
                onClick={onBackToStageTile}
                className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 flex items-center gap-1 shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Stage Tile</span>
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-semibold text-slate-700"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
