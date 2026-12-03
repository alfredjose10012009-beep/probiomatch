import { AlertCircle, Inbox, Loader2 } from 'lucide-react';
import { GlassCard } from './GlassCard';

export function LoadingState({ label = 'Running computational module...' }: { label?: string }) {
  return (
    <GlassCard className="p-8 flex flex-col items-center justify-center text-center gap-3">
      <Loader2 className="h-7 w-7 animate-spin text-accent-primary" />
      <p className="text-sm font-medium text-text-secondary">{label}</p>
    </GlassCard>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <GlassCard className="p-8 flex flex-col items-center justify-center text-center gap-3">
      <div className="h-11 w-11 rounded-full bg-indigo-50 border border-indigo-200/70 flex items-center justify-center text-accent-primary">
        <Inbox className="h-5 w-5" />
      </div>
      <div>
        <h3 className="text-sm font-bold text-text-primary">{title}</h3>
        <p className="mt-1 text-xs text-text-muted max-w-md">{description}</p>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="glass-pill px-4 py-1.5 text-xs font-semibold text-accent-primary hover:bg-white transition"
        >
          {actionLabel}
        </button>
      )}
    </GlassCard>
  );
}

export function ErrorState({
  title = 'Module Validation Notice',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <GlassCard className="p-6 border-red-200 bg-red-50/70 flex items-start gap-3">
      <AlertCircle className="h-5 w-5 text-accent-flag shrink-0 mt-0.5" />
      <div className="flex-1">
        <h3 className="text-sm font-bold text-accent-flag">{title}</h3>
        <p className="mt-1 text-xs text-text-secondary">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 glass-pill px-3 py-1 text-xs font-semibold text-text-primary hover:bg-white"
          >
            Reset Input
          </button>
        )}
      </div>
    </GlassCard>
  );
}
