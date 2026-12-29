import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ManagementStats({ items, busy = false }) {
  return (
    <dl aria-busy={busy} className="grid gap-3 sm:grid-cols-3">
      {items.map(({ id, label, value, icon: Icon }) => (
        <div key={id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-(--studio-line) bg-(--studio-paper) p-4">
          <span className="row-span-2 grid size-10 place-items-center rounded-lg bg-[#c23b0b]/10 text-(--studio-accent)">
            <Icon size={19} aria-hidden="true" />
          </span>
          <dt className="self-end text-sm text-(--studio-muted)">{label}</dt>
          <dd className="self-start text-2xl font-semibold leading-none tabular-nums">{value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ManagementFilters({ searchLabel, applyLabel, resetLabel, onApply, onReset, error, children }) {
  function handleSubmit(event) {
    event.preventDefault();
    onApply(new FormData(event.currentTarget));
  }

  return (
    <form onSubmit={handleSubmit} onReset={onReset} className="rounded-xl border border-(--studio-line) bg-(--studio-paper) p-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid min-w-0 flex-1 basis-56 gap-1.5 text-sm font-medium">
          {searchLabel}
          <span className="relative block">
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-(--studio-muted)" />
            <Input name="search" type="search" className="h-10 pl-9" />
          </span>
        </label>
        {children}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" className="h-10 bg-[#c23b0b] text-white hover:bg-[#a9310a]">{applyLabel}</Button>
          <Button type="reset" variant="outline" className="h-10">{resetLabel}</Button>
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-(--studio-accent)">{error}</p>}
    </form>
  );
}
