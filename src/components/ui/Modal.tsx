'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  hideHeader?: boolean;
}

const MAX_WIDTH_CLASS: Record<NonNullable<ModalProps['maxWidth']>, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-lg',
  xl: 'sm:max-w-xl',
  '2xl': 'sm:max-w-2xl',
};

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  maxWidth = 'lg',
  hideHeader = false,
}: ModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      {/* Full-Viewport Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[3px] animate-backdrop"
      />

      {/* Dialog Surface: Bottom Sheet on Mobile, Centered Card on PC */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative z-10 w-full ${MAX_WIDTH_CLASS[maxWidth]} max-h-[88dvh] sm:max-h-[calc(100dvh-3rem)] bg-white rounded-t-[24px] sm:rounded-2xl shadow-[0_24px_64px_-12px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/10 flex flex-col overflow-hidden animate-sheet-up sm:animate-modal-pop`}
      >
        {/* Mobile Drag Pill */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0 bg-white">
          <span className="w-10 h-1 rounded-full bg-slate-300" />
        </div>

        {/* Pinned Header */}
        {!hideHeader && (
          <div className="px-5 sm:px-6 pt-2.5 sm:pt-4 pb-3.5 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0 bg-white">
            <div className="flex items-center gap-3 min-w-0">
              {icon && (
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[#0b6b4d] flex items-center justify-center shrink-0">
                  {icon}
                </div>
              )}
              <div className="min-w-0">
                {title && (
                  <h2 className="font-bold text-sm sm:text-base text-slate-900 tracking-[-0.015em] truncate">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">{subtitle}</p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="w-8 h-8 rounded-full bg-slate-100/80 hover:bg-slate-200/80 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 py-4 modal-scroll">
          {children}
        </div>

        {/* Pinned Action Footer */}
        {footer && (
          <div className="px-5 sm:px-6 py-3.5 bg-slate-50/90 border-t border-slate-100 flex items-center justify-end gap-2 shrink-0 pb-safe sm:pb-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
