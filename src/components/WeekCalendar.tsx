import { useEffect, useMemo, useRef } from 'react';

const WEEK_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

interface DayItem {
    date: Date;
    weekday: string;
    monthDay: string;
    isToday: boolean;
}

function startOfDay(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, delta: number): Date {
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    next.setDate(next.getDate() + delta);
    return next;
}

function getMonday(d: Date): Date {
    const day = d.getDay(); // 0=周日, 1=周一...
    const diff = day === 0 ? -6 : 1 - day;
    return addDays(startOfDay(d), diff);
}

function getISOWeekInfo(date: Date): { year: number; week: number } {
    const target = startOfDay(date);
    const dayNr = (target.getDay() + 6) % 7; // 周一=0
    const thursday = addDays(target, 3 - dayNr);
    const year = thursday.getFullYear();

    const firstThursday = new Date(year, 0, 4);
    const firstDayNr = (firstThursday.getDay() + 6) % 7;
    const firstThursdayOfYear = addDays(firstThursday, 3 - firstDayNr);

    const diffDays = Math.round(
        (thursday.getTime() - firstThursdayOfYear.getTime()) / 86400000
    );
    const week = Math.floor(diffDays / 7) + 1;

    return { year, week };
}

function pad2(n: number): string {
    return String(n).padStart(2, '0');
}

function formatShort(date: Date): string {
    return `${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}`;
}

function formatRange(start: Date, end: Date): string {
    return `${pad2(start.getMonth() + 1)}.${pad2(start.getDate())} – ${pad2(end.getMonth() + 1)}.${pad2(end.getDate())}`;
}

export function WeekCalendar() {
    const scrollRef = useRef<HTMLDivElement | null>(null);

    const { weekYear, weekNumber, rangeText, days } = useMemo(() => {
        const today = startOfDay(new Date());
        const monday = getMonday(today);
        const sunday = addDays(monday, 6);
        const { year, week } = getISOWeekInfo(today);

        const list: DayItem[] = Array.from({ length: 7 }, (_, i) => {
            const date = addDays(monday, i);
            return {
                date,
                weekday: WEEK_LABELS[i],
                monthDay: formatShort(date),
                isToday: date.getTime() === today.getTime(),
            };
        });

        return {
            weekYear: year,
            weekNumber: week,
            rangeText: formatRange(monday, sunday),
            days: list,
        };
    }, []);

    // 手机端默认滚到今天附近
    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;

        const todayEl = el.querySelector('.week-day-today') as HTMLElement | null;
        if (todayEl) {
            const targetLeft = todayEl.offsetLeft - el.clientWidth / 2 + todayEl.clientWidth / 2;
            el.scrollLeft = Math.max(0, targetLeft);
        }
    }, []);

    return (
        <div className="week-card">
            <div className="week-head">
                <div className="week-title">
                    {weekYear} 第 {weekNumber} 周
                </div>
                <div className="week-range">{rangeText}</div>
            </div>

            <div className="week-scroll" ref={scrollRef}>
                <div className="week-grid">
                    {days.map((day) => (
                        <div
                            key={day.weekday + day.monthDay}
                            className={`week-day-card ${day.isToday ? 'week-day-today' : ''}`}
                        >
                            <div className="week-day-week">{day.weekday}</div>
                            <div className="week-day-date">{day.monthDay}</div>
                            <div className="week-day-divider" />
                            <div className="week-day-note">{day.isToday ? '今天' : '-'}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}