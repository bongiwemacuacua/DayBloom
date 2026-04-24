import React, { useState, useEffect } from 'react';
import { 
  format, addMonths, subMonths, startOfMonth, endOfMonth, 
  startOfWeek, endOfWeek, isSameMonth, isSameDay, isToday, eachDayOfInterval 
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface CalendarProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

export default function Calendar({ selectedDate, onSelectDate }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(selectedDate));
  const [tasks] = useLocalStorage<any[]>('daybloom_tasks', []);

  useEffect(() => {
    if (!isSameMonth(selectedDate, currentMonth)) {
      setCurrentMonth(startOfMonth(selectedDate));
    }
  }, [selectedDate, currentMonth]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  return (
    <div className="w-full select-none">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
          {format(currentMonth, 'MMMM yyyy')}
        </h3>
        <div className="flex gap-1">
          <button onClick={prevMonth} className="p-1 rounded-md hover:bg-purple-50 text-slate-400 hover:text-purple-600 transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={nextMonth} className="p-1 rounded-md hover:bg-purple-50 text-slate-400 hover:text-purple-600 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-[10px] text-center font-medium mb-2">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <span key={i} className="text-slate-300 py-1">
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-[10px] text-center font-medium">
        {days.map((day, idx) => {
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isTdy = isToday(day);
          
          const dateStr = format(day, 'yyyy-MM-dd');
          const dayTasksCount = tasks.filter((t: any) => t.dateStr === dateStr && !t.completed).length;

          return (
            <button
              key={idx}
              onClick={() => onSelectDate(day)}
              className={`
                p-2 relative flex flex-col items-center justify-center rounded-md transition-all h-10
                ${!isCurrentMonth ? 'text-slate-200 hover:text-slate-400' : 'text-slate-600 hover:bg-purple-50'}
                ${isSelected ? '!bg-pink-100 !text-pink-600 !font-bold' : ''}
                ${isTdy && !isSelected ? 'text-purple-600 font-bold bg-purple-50' : ''}
              `}
            >
              <span>{format(day, 'd')}</span>
              {dayTasksCount > 0 && (
                <div className="flex gap-0.5 mt-0.5 absolute bottom-1.5">
                  {Array.from({ length: Math.min(dayTasksCount, 3) }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-1 h-1 rounded-full ${isSelected ? 'bg-pink-400' : 'bg-purple-300'}`} 
                    />
                  ))}
                  {dayTasksCount > 3 && (
                    <div className={`w-1 h-1 rounded-full ${isSelected ? 'bg-pink-400' : 'bg-purple-300'}`} />
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
