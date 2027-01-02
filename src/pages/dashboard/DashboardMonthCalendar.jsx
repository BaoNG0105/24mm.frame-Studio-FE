import { ChevronLeft, ChevronRight } from 'lucide-react';
import { memo, useState } from 'react';

const monthButtonClass = 'grid size-9 shrink-0 place-items-center rounded-lg text-[#fae4d6] hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white';

export default memo(function DashboardMonthCalendar({ today, locale }) {
  const [month, setMonth] = useState(() => new Date(today.slice(0, 7) + '-01T00:00:00Z'));
  const year = month.getUTCFullYear();
  const monthIndex = month.getUTCMonth();
  const firstWeekday = (month.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const todayNumber = today.startsWith(month.toISOString().slice(0, 7)) ? Number(today.slice(8)) : null;
  const monthLabel = month.toLocaleDateString(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    new Date(Date.UTC(2024, 0, index + 1)).toLocaleDateString(locale, { weekday: 'short', timeZone: 'UTC' }),
  );
  const isEnglish = locale === 'en-GB';

  function changeMonth(offset) {
    setMonth((current) => new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + offset, 1)));
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-2 flex items-center justify-between gap-2">
        <button type="button" className={monthButtonClass} aria-label={isEnglish ? 'Previous month' : 'Tháng trước'} onClick={() => changeMonth(-1)}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <h2 className="text-base font-semibold capitalize sm:text-lg" aria-live="polite">{monthLabel}</h2>
        <button type="button" className={monthButtonClass} aria-label={isEnglish ? 'Next month' : 'Tháng sau'} onClick={() => changeMonth(1)}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
      <table className="w-full table-fixed text-center text-sm tabular-nums" aria-label={monthLabel}>
        <thead>
          <tr>
            {weekdays.map((day) => <th key={day} scope="col" className="h-8 text-xs font-medium text-[#fae4d6]">{day}</th>)}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }, (_, week) => (
            <tr key={week}>
              {Array.from({ length: 7 }, (_, weekday) => {
                const day = week * 7 + weekday - firstWeekday + 1;
                return (
                  <td key={weekday} className="h-8">
                    {day > 0 && day <= daysInMonth && (
                      <span
                        aria-current={day === todayNumber ? 'date' : undefined}
                        className={day === todayNumber ? 'inline-grid size-8 place-items-center rounded-full bg-[#fae4d6] font-semibold text-[#702b13]' : undefined}
                      >
                        {day}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
