import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { NominationStatus, PaginationMeta } from '../types';

interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string;
  label: string;
}

export function PasswordInput({
  id,
  label,
  className = '',
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <span className="block">
      <label htmlFor={id} className="block text-sm font-medium text-zinc-700">
        {label}
      </label>
      <span className="relative mt-1.5 block">
        <input
          id={id}
          {...props}
          type={visible ? 'text' : 'password'}
          className={`w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-3.5 pr-10 text-sm text-zinc-900 focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15 ${className}`.trim()}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 transition-colors hover:text-[#4E122C] focus:text-[#4E122C] focus:outline-none"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </span>
    </span>
  );
}

function pillClasses(variant: 'primary' | 'secondary', size: 'sm' | 'md') {
  const pad =
    size === 'sm'
      ? 'h-10 pl-4 pr-1.5 text-[13px] gap-3'
      : 'h-11 pl-5 pr-1.5 text-sm gap-3.5';
  const base = `inline-flex max-w-full shrink-0 whitespace-nowrap items-center justify-between rounded-full font-semibold leading-normal transition-colors cursor-pointer disabled:cursor-not-allowed ${pad}`;
  if (variant === 'primary') {
    return `${base} bg-[#4E122C] text-white hover:bg-[#3A0C20] disabled:bg-zinc-200 disabled:text-zinc-500`;
  }
  return `${base} bg-white text-zinc-900 ring-1 ring-zinc-200 hover:ring-zinc-300 hover:bg-zinc-50`;
}

function PillIcon({
  variant,
  size,
  disabled,
}: {
  variant: 'primary' | 'secondary';
  size: 'sm' | 'md';
  disabled?: boolean;
}) {
  const dim = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const iconDim = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const tone = disabled
    ? 'bg-zinc-300 text-zinc-500'
    : variant === 'primary'
      ? 'bg-white text-[#4E122C]'
      : 'bg-[#4E122C] text-white';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${dim} ${tone}`}
    >
      {variant === 'primary' ? (
        <ArrowRight className={iconDim} />
      ) : (
        <ArrowUpRight className={iconDim} />
      )}
    </span>
  );
}

export function PillButton({
  children,
  variant = 'primary',
  size = 'md',
  dot = false,
  className = '',
  disabled,
  type = 'button',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md';
  dot?: boolean;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`${pillClasses(variant, size)} ${className}`}
      {...rest}
    >
      <span className="inline-flex items-center gap-2">
        {dot && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-500" />}
        {children}
      </span>
      <PillIcon variant={variant} size={size} disabled={disabled} />
    </button>
  );
}

export function PillLink({
  to,
  children,
  variant = 'primary',
  size = 'md',
  dot = false,
  className = '',
  onClick,
}: {
  to: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md';
  dot?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`${pillClasses(variant, size)} ${className}`}
    >
      <span className="inline-flex items-center gap-2">
        {dot && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-500" />}
        {children}
      </span>
      <PillIcon variant={variant} size={size} />
    </Link>
  );
}

export function StatusBadge({ status }: { status: NominationStatus }) {
  const styles: Record<NominationStatus, { wrap: string; dot: string }> = {
    Pending: {
      wrap: 'bg-amber-50 text-amber-800 ring-1 ring-amber-500/20',
      dot: 'bg-amber-500',
    },
    Accepted: {
      wrap: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500/20',
      dot: 'bg-emerald-600',
    },
    Rejected: {
      wrap: 'bg-rose-50 text-rose-800 ring-1 ring-rose-500/20',
      dot: 'bg-[#4E122C]',
    },
  };

  const { wrap, dot } = styles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${wrap}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {status}
    </span>
  );
}

export function AlertBanner({
  variant = 'error',
  message,
  onClose,
}: {
  variant?: 'error' | 'success';
  message: string;
  onClose?: () => void;
}) {
  if (!message) return null;
  const isError = variant === 'error';

  return (
    <aside
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm ring-1 ${
        isError
          ? 'bg-rose-50 text-rose-950 ring-rose-200'
          : 'bg-emerald-50 text-emerald-950 ring-emerald-200'
      }`}
    >
      <p className="flex items-start gap-2.5">
        {isError ? (
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-[#4E122C]" />
        ) : (
          <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-700" />
        )}
        <span>{message}</span>
      </p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="text-current/60 hover:text-current cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </aside>
  );
}

export function Spinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-2.5 py-12 text-sm text-zinc-500"
    >
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-200 border-t-[#4E122C]" />
      {label}
    </p>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-white px-6 py-14 text-center ring-1 ring-zinc-200/80">
      <h3 className="text-base font-bold text-zinc-900">{title}</h3>
      <p className="mt-1.5 text-sm text-zinc-500 max-w-md mx-auto">{description}</p>
      {action && <p className="mt-5">{action}</p>}
    </section>
  );
}

export function Pagination({
  meta,
  onPageChange,
  className = 'pt-2',
}: {
  meta?: PaginationMeta | null;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  if (!meta || meta.totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-600 ${className}`}
    >
      <span className="tabular-nums">
        Page <strong className="text-zinc-900">{meta.page}</strong> of{' '}
        <strong className="text-zinc-900">{meta.totalPages}</strong> · {meta.total} records
      </span>
      <span className="inline-flex items-center gap-1.5">
        <button
          type="button"
          disabled={!meta.hasPrevPage}
          onClick={() => onPageChange(meta.page - 1)}
          className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-semibold text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Previous
        </button>
        <button
          type="button"
          disabled={!meta.hasNextPage}
          onClick={() => onPageChange(meta.page + 1)}
          className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-semibold text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </span>
    </nav>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <section
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/35 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <article className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white ring-1 ring-zinc-200">
        <header className="flex items-center justify-between px-6 py-4 bg-zinc-50">
          <h2 className="text-base font-bold text-zinc-900">{title}</h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <section className="p-6">{children}</section>
      </article>
    </section>
  );
}
