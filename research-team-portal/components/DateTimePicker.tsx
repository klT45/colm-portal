import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

/**
 * DateTimePicker - 支持中英文、带"确定/取消"按钮的自定义日期时间选择器。
 *
 * value 格式：'YYYY-MM-DDTHH:mm'（与原生 <input type="datetime-local"> 一致）
 * onChange 只在点击"确定"时触发（可传 undefined 表示清空）。
 */
type Props = {
  value?: string;
  onChange?: (value?: string) => void;
  className?: string;
  language?: 'cn' | 'en';
  placeholder?: string;
  min?: string;
  max?: string;
};

const pad = (n: number) => String(n).padStart(2, '0');

const parseValue = (value?: string): Date | null => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDateInput = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const WEEK_HEADERS_CN = ['日', '一', '二', '三', '四', '五', '六'];
const WEEK_HEADERS_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS_CN = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const DateTimePicker: React.FC<Props> = ({
  value,
  onChange,
  className,
  language = 'cn',
  placeholder,
}) => {
  const initial = parseValue(value) ?? new Date();
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date | null>(parseValue(value));
  const [time, setTime] = useState<string>(value ? value.slice(11, 16) : '');
  const rootRef = useRef<HTMLDivElement>(null);

  const isCn = language === 'cn';
  const weekHeaders = isCn ? WEEK_HEADERS_CN : WEEK_HEADERS_EN;
  const months = isCn ? MONTHS_CN : MONTHS_EN;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const grid = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startDay = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < startDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(viewYear, viewMonth, d));
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear(viewYear - 1);
      setViewMonth(11);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear(viewYear + 1);
      setViewMonth(0);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const openPicker = () => {
    const base = parseValue(value) ?? new Date();
    setViewYear(base.getFullYear());
    setViewMonth(base.getMonth());
    setSelectedDate(parseValue(value));
    setTime(value ? value.slice(11, 16) : '');
    setOpen(true);
  };

  const handleConfirm = () => {
    if (selectedDate) {
      const hh = time.slice(0, 2);
      const mm = time.slice(3, 5);
      if (/^\d{2}:\d{2}$/.test(time)) {
        const result = `${formatDateInput(selectedDate)}T${time}`;
        onChange?.(result);
      } else {
        // 未填写时间时保留日期并附默认时间 00:00
        const fallback = `${formatDateInput(selectedDate)}T${hh || '00'}:${mm || '00'}`;
        onChange?.(fallback);
      }
    }
    setOpen(false);
  };

  const handleClear = () => {
    onChange?.(undefined);
    setOpen(false);
  };

  const displayText = value || '';

  return (
    <div ref={rootRef} className={`relative ${className || ''}`}>
      <button
        type="button"
        onClick={openPicker}
        className="inline-flex w-full items-center justify-between gap-2 rounded-none border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        <span className={displayText ? 'text-slate-900' : 'text-slate-400'}>
          {displayText || placeholder || (isCn ? '选择日期时间' : 'Select date & time')}
        </span>
        <CalendarIcon className="h-4 w-4 text-slate-400" />
      </button>

      {open && (
        <div className="absolute z-30 mt-2 w-[300px] rounded-none border border-slate-200 bg-white p-3 shadow-xl">
          {/* 年月切换 */}
          <div className="mb-2 flex items-center justify-between">
            <button type="button" onClick={prevMonth} className="rounded-none p-1 text-slate-500 hover:bg-slate-100">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold text-slate-900">
              {viewYear} {months[viewMonth]}
            </span>
            <button type="button" onClick={nextMonth} className="rounded-none p-1 text-slate-500 hover:bg-slate-100">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* 星期表头 */}
          <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-400">
            {weekHeaders.map((w, i) => (
              <div key={i} className="py-1">{w}</div>
            ))}
          </div>

          {/* 日期网格 */}
          <div className="grid grid-cols-7 gap-0.5">
            {grid.map((date, i) => {
              if (!date) return <div key={i} />;
              const isSelected = selectedDate && isSameDay(date, selectedDate);
              const isToday = isSameDay(date, new Date());
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedDate(date)}
                  className={`flex h-8 items-center justify-center rounded-none text-sm transition ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : isToday
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          {/* 时间输入 */}
          {selectedDate && (
            <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
              <span className="text-xs font-medium text-slate-500">
                {isCn ? '时间' : 'Time'}
              </span>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-none border border-slate-300 px-2 py-1.5 text-sm"
              />
            </div>
          )}

          {/* 确定/取消/清空 */}
          <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
            {value && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 rounded-none px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100"
              >
                <X className="h-3 w-3" />
                {isCn ? '清空' : 'Clear'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="ml-auto rounded-none px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              {isCn ? '取消' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="rounded-none bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {isCn ? '确定' : 'OK'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
