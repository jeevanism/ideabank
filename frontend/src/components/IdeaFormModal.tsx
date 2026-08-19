import React, { useState, useEffect } from 'react';
import { X, Save, User, Mail } from 'lucide-react';
import type { Idea, IdeaFormData } from '../types';
import { RichTextEditor } from './RichTextEditor';
import { Dharmachakra } from './BuddhistIcon';

interface IdeaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: IdeaFormData) => void;
  initialData?: Idea | null;
  isSubmitting?: boolean;
}

export const IdeaFormModal: React.FC<IdeaFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isSubmitting = false
}) => {
  const [formData, setFormData] = useState<IdeaFormData>({
    title: '',
    description: '',
    contributor_name: '',
    contributor_email: '',
    contributor_skills: '',
    contributor_experience: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        id: initialData.id,
        title: initialData.title || '',
        description: initialData.description || '',
        contributor_name: initialData.contributor_name || '',
        contributor_email: initialData.contributor_email || '',
        contributor_skills: initialData.contributor_skills || '',
        contributor_experience: initialData.contributor_experience || ''
      });
    } else {
      setFormData({
        title: '',
        description: '',
        contributor_name: '',
        contributor_email: '',
        contributor_skills: '',
        contributor_experience: ''
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div className="bg-bg-elevated rounded-2xl border border-border-main shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden text-text-main animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-border-subtle flex justify-between items-center bg-bg-surface">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-badge-bg text-badge-text border border-badge-border rounded-xl shadow-sm">
              <Dharmachakra size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-text-main">
                {initialData ? 'Edit Idea' : 'Submit New Idea'}
              </h3>
              <p className="text-[11px] text-text-dim">Share concepts with the community</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-text-dim hover:text-text-main hover:bg-chip-bg rounded-lg transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form id="idea-form" onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {/* Idea Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text-dim mb-1.5">
              Idea Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Next-Gen Developer Workspace"
              className="w-full px-4 py-2.5 border border-border-main rounded-xl bg-bg-surface text-text-main placeholder-text-dim focus:outline-none focus:border-border-hover text-sm transition"
            />
          </div>

          {/* Idea Description (Rich Text Editor HTML) */}
          <RichTextEditor
            label="Idea Description *"
            value={formData.description}
            onChange={(val) => setFormData({ ...formData, description: val })}
            placeholder="Describe your idea details, feature set, target audience..."
          />

          <hr className="border-border-subtle my-4" />

          {/* Contributor Section Header */}
          <div className="text-[11px] font-bold uppercase tracking-widest text-text-dim">
            Contributor Information
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Contributor Name */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-text-dim mb-1.5 flex items-center gap-1.5">
                <User size={13} className="text-text-dim" /> Name *
              </label>
              <input
                type="text"
                required
                value={formData.contributor_name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, contributor_name: e.target.value })}
                placeholder="Jane Doe"
                className="w-full px-4 py-2.5 border border-border-main rounded-xl bg-bg-surface text-text-main placeholder-text-dim focus:outline-none focus:border-border-hover text-sm transition"
              />
            </div>

            {/* Contributor Email */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-text-dim mb-1.5 flex items-center gap-1.5">
                <Mail size={13} className="text-text-dim" /> Email *
              </label>
              <input
                type="email"
                required
                value={formData.contributor_email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, contributor_email: e.target.value })}
                placeholder="jane@example.com"
                className="w-full px-4 py-2.5 border border-border-main rounded-xl bg-bg-surface text-text-main placeholder-text-dim focus:outline-none focus:border-border-hover text-sm transition"
              />
            </div>
          </div>

          {/* Contributor Skills (Rich Text HTML Editor) */}
          <RichTextEditor
            label="Contributor Skills"
            value={formData.contributor_skills}
            onChange={(val) => setFormData({ ...formData, contributor_skills: val })}
            placeholder="Key skills, tech stack, certifications..."
          />

          {/* Contributor Experience (Rich Text HTML Editor) */}
          <RichTextEditor
            label="Contributor Experience"
            value={formData.contributor_experience}
            onChange={(val) => setFormData({ ...formData, contributor_experience: val })}
            placeholder="Years of experience, notable projects..."
          />
        </form>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-border-subtle bg-bg-surface flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-text-dim hover:text-text-main hover:bg-chip-bg rounded-xl transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="idea-form"
            disabled={isSubmitting}
            className="px-5 py-2 bg-brand-btn hover:bg-brand-btn-hover text-brand-btn-text border border-brand-btn-border rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm disabled:opacity-50 transition"
          >
            <Save size={15} />
            <span>{initialData ? 'Save Changes' : 'Save Idea'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
