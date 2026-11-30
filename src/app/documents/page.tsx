'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/context';
import { DocumentCategory, DocumentVisibility } from '@/types/database.types';
import {
  FolderLock,
  Upload,
  FileText,
  Download,
  Search,
  History,
  X,
} from 'lucide-react';

export default function DocumentsPage() {
  const { user, documents, addDocument } = useAuth();
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('general');
  const [visibility, setVisibility] = useState<DocumentVisibility>('club');

  const filteredDocs = documents.filter((doc) => {
    const matchSearch =
      doc.title.toLowerCase().includes(search.toLowerCase()) ||
      (doc.description && doc.description.toLowerCase().includes(search.toLowerCase()));

    if (!matchSearch) return false;
    if (selectedCategory !== 'all' && doc.category !== selectedCategory) return false;
    return true;
  });

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addDocument({
      title: title.trim(),
      description: description.trim() || 'Club document record.',
      storage_path: `vault/${category}/${title.toLowerCase().replace(/\s+/g, '_')}.pdf`,
      category,
      visibility,
      uploaded_by: user?.id || 'usr-yassine-001',
    });

    setTitle('');
    setDescription('');
    setShowUploadModal(false);
  };

  return (
    <AppShell>
      <div className="pt-4 sm:pt-6 flex flex-col gap-4 max-w-4xl mx-auto w-full stagger-children">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-0.5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[#0b6b4d] flex items-center justify-center shrink-0">
              <FolderLock className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-bold text-lg sm:text-xl text-slate-900 tracking-[-0.02em]">{t('documents.title')}</h1>
              <p className="text-xs text-slate-500">{t('documents.subtitle')}</p>
            </div>
          </div>

          <button
            onClick={() => setShowUploadModal(true)}
            className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b6b4d] text-white font-semibold text-xs shadow-2xs hover:bg-[#08543c] transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>{t('documents.uploadFile')}</span>
          </button>
        </div>

        {/* Handover Pack Banner */}
        <div className="surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-emerald-50/50 to-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0b6b4d] text-white flex items-center justify-center shrink-0">
              <History className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-sm text-slate-900">{t('documents.transitionPackTitle')}</h2>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{t('documents.transitionPackDesc')}</p>
            </div>
          </div>
          <button
            onClick={() => alert('Preparing handover archive download...')}
            className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-white text-slate-800 font-semibold text-xs border border-slate-200 hover:bg-slate-50 shrink-0 transition-colors"
          >
            {t('documents.exportPack')}
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="flex-1 flex items-center bg-white px-3.5 py-2 rounded-xl border border-slate-200/90 shadow-2xs focus-within:border-emerald-600 transition-colors">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('documents.searchPlaceholder')}
              className="w-full bg-transparent border-0 p-0 pl-2.5 focus:outline-none text-xs text-slate-900"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {['all', 'charter', 'finance', 'event_runbook', 'handover', 'general'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all border ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50'
                }`}
              >
                {cat.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Documents List */}
        <div className="flex flex-col gap-2.5">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="surface-interactive p-3.5 sm:p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0b6b4d] flex items-center justify-center shrink-0 border border-emerald-200/60">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-xs sm:text-sm text-slate-900 truncate max-w-full">
                      {doc.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium capitalize">
                      {doc.category.replace('_', ' ')}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-medium">
                      {doc.visibility}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{doc.description}</p>
                  <span className="text-[10.5px] font-mono text-slate-400 mt-1 truncate block">
                    {doc.storage_path}
                  </span>
                </div>
              </div>

              <button
                onClick={() => alert(`Downloading file: ${doc.title}`)}
                className="p-2.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-[#0b6b4d] transition-colors shrink-0"
                title="Download file"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          ))}

          {filteredDocs.length === 0 && (
            <div className="surface-card p-10 text-center text-xs text-slate-400">
              {t('documents.noDocuments')}
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/40 backdrop-blur-[2px] animate-backdrop">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 max-w-md w-full shadow-2xl border border-slate-200 flex flex-col gap-4 animate-sheet-up sm:animate-modal-pop pb-safe">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900">{t('documents.uploadModalTitle')}</h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="flex flex-col gap-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700">{t('documents.documentTitle')}</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. General Assembly Minutes — Nov 2026"
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">{t('tasks.taskDescription')}</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short summary of what this document covers..."
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">{t('documents.documentCategory')}</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0b6b4d]"
                  >
                    <option value="charter">Charter & Statutes</option>
                    <option value="finance">Finance & Budget</option>
                    <option value="event_runbook">Event Runbook</option>
                    <option value="handover">Handover Guide</option>
                    <option value="training">Training Material</option>
                    <option value="general">General</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">{t('documents.documentVisibility')}</label>
                  <select
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as any)}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0b6b4d]"
                  >
                    <option value="club">All club members</option>
                    <option value="department">Department only</option>
                    <option value="restricted">Bureau officers only</option>
                  </select>
                </div>
              </div>

              <div className="p-4 bg-[#f7f8f6] rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
                <Upload className="w-5 h-5 mx-auto text-[#0b6b4d] mb-1" />
                <span>PDF or document archive indexed in the club vault</span>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#0b6b4d] text-white hover:bg-[#08543c]"
                >
                  {t('common.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
