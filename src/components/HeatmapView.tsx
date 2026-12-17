import { useEffect, useMemo, useRef, useState } from 'react';
import type { ActivityDay } from '../generated/activity';
import { articleMap } from '../articleTree';

interface Props {
    days: Record<string, ActivityDay>;
    totalArticles: number;
    onOpenArticle: (articlePath: string) => void;
}

interface DayCell {
    date: string;
    count: number;
    articles: string[];
    isFuture: boolean;
}

function formatDate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function startOfDay(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, delta: number): Date {
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    next.setDate(next.getDate() + delta);
    return next;
}

function getLevel(count: number): number {
    if (count <= 0) return 0;
    if (count === 1) return 1;
    if (count === 2) return 2;
    if (count === 3) return 3;
    return 4;
}

function computeLongestStreak(days: Record<string, ActivityDay>): number {
    const dates = Object.keys(days).sort();
    if (dates.length === 0) return 0;

    let longest = 1;
    let current = 1;

    for (let i = 1; i < dates.length; i++) {
        const prev = new Date(`${dates[i - 1]}T00:00:00`);
        const curr = new Date(`${dates[i]}T00:00:00`);
        const diff = Math.round((curr.getTime() - prev.getTime()) / 86400000);

        if (diff === 1) {
            current += 1;
            longest = Math.max(longest, current);
        } else if (diff > 1) {
            current = 1;
        }
    }

    return longest;
}

export function HeatmapView({ days, totalArticles, onOpenArticle }: Props) {
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    const { weeks, monthLabels } = useMemo(() => {
        const today = startOfDay(new Date());
        // 本周周一
        const dayOfWeek = (today.getDay() + 6) % 7; // 0=周一 ... 6=周日
        const thisMonday = addDays(today, -dayOfWeek);
        // 往前推 52 周，共 53 列
        const startMonday = addDays(thisMonday, -52 * 7);

        const columns: DayCell[][] = [];
        const labels: { weekIndex: number; text: string }[] = [];
        let lastMonth = -1;

        for (let w = 0; w < 53; w++) {
            const col: DayCell[] = [];
            for (let d = 0; d < 7; d++) {
                const dateObj = addDays(startMonday, w * 7 + d);
                const dateStr = formatDate(dateObj);
                const info = days[dateStr];
                const isFuture = dateObj.getTime() > today.getTime();

                col.push({
                    date: dateStr,
                    count: info?.count ?? 0,
                    articles: info?.articles ?? [],
                    isFuture,
                });

                if (d === 0 && !isFuture) {
                    const month = dateObj.getMonth();
                    if (month !== lastMonth) {
                        labels.push({
                            weekIndex: w,
                            text: `${month + 1}月`,
                        });
                        lastMonth = month;
                    }
                }
            }
            columns.push(col);
        }

        return { weeks: columns, monthLabels: labels };
    }, [days]);

    useEffect(() => {
        const el = scrollRef.current;
        if (el) {
            el.scrollLeft = el.scrollWidth;
        }
    }, []);

    // 默认选最近一个活跃日，方便直接看到内容
    const defaultActiveDate = useMemo(() => {
        const activeDates = Object.keys(days).sort();
        return activeDates.length > 0 ? activeDates[activeDates.length - 1] : null;
    }, [days]);

    const activeDate = selectedDate ?? defaultActiveDate;
    const activeDay = activeDate ? days[activeDate] : undefined;

    const activeDaysCount = Object.keys(days).length;
    const longestStreak = useMemo(() => computeLongestStreak(days), [days]);
    const latestDate = defaultActiveDate ?? '—';

    return (
        <section className="page-view heatmap-view">
            <h1>更新热力图</h1>
            <p>记录 src/posts 下文章的新增与修改节奏，数据自动来自 Git 提交历史。</p>

            <div className="heatmap-stats">
                <div className="stat-card">
                    <span className="stat-label">总文章数</span>
                    <strong className="stat-value">{totalArticles}</strong>
                </div>
                <div className="stat-card">
                    <span className="stat-label">活跃天数</span>
                    <strong className="stat-value">{activeDaysCount}</strong>
                </div>
                <div className="stat-card">
                    <span className="stat-label">最长连续</span>
                    <strong className="stat-value">{longestStreak} 天</strong>
                </div>
                <div className="stat-card">
                    <span className="stat-label">最近更新</span>
                    <strong className="stat-value stat-date">{latestDate}</strong>
                </div>
            </div>

            <div className="heatmap-card">
                <div className="heatmap-scroll" ref={scrollRef}>
                    <div className="heatmap-inner">
                        <div className="heatmap-months">
                            {monthLabels.map((label) => (
                                <span
                                    key={`${label.weekIndex}-${label.text}`}
                                    className="heatmap-month"
                                    style={{ left: `${label.weekIndex * 16}px` }}
                                >
                  {label.text}
                </span>
                            ))}
                        </div>

                        <div className="heatmap-body">
                            <div className="heatmap-weekdays">
                                <span>一</span>
                                <span />
                                <span>三</span>
                                <span />
                                <span>五</span>
                                <span />
                                <span />
                            </div>

                            <div className="heatmap-grid">
                                {weeks.map((week, wi) => (
                                    <div className="heatmap-week" key={wi}>
                                        {week.map((cell) => {
                                            const level = getLevel(cell.count);
                                            const isSelected = activeDate === cell.date && !cell.isFuture;
                                            return (
                                                <button
                                                    key={cell.date}
                                                    type="button"
                                                    disabled={cell.isFuture}
                                                    className={`heatmap-cell level-${level} ${
                                                        cell.isFuture ? 'future' : ''
                                                    } ${isSelected ? 'selected' : ''}`}
                                                    title={
                                                        cell.isFuture
                                                            ? cell.date
                                                            : `${cell.date} · 更新 ${cell.count} 篇`
                                                    }
                                                    onClick={() => !cell.isFuture && setSelectedDate(cell.date)}
                                                />
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="heatmap-legend">
                    <span>少</span>
                    <span className="legend-cell level-0" />
                    <span className="legend-cell level-1" />
                    <span className="legend-cell level-2" />
                    <span className="legend-cell level-3" />
                    <span className="legend-cell level-4" />
                    <span>多</span>
                </div>
            </div>

            <div className="heatmap-detail">
                {activeDate ? (
                    <>
                        <h3 className="heatmap-detail-title">
                            {activeDate} · 更新 {activeDay?.count ?? 0} 篇
                        </h3>

                        {activeDay && activeDay.count > 0 ? (
                            <ul className="heatmap-article-list">
                                {activeDay.articles.map((articlePath) => {
                                    const exists = articleMap.has(articlePath);
                                    const display = articlePath.replace(/\.md$/i, '').replace(/\//g, ' / ');
                                    return (
                                        <li key={articlePath}>
                                            <button
                                                type="button"
                                                className="heatmap-article-btn"
                                                disabled={!exists}
                                                onClick={() => exists && onOpenArticle(articlePath)}
                                            >
                                                📄 {display}
                                                {!exists && '（已移除）'}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <p className="heatmap-empty">当天没有文章更新记录。</p>
                        )}
                    </>
                ) : (
                    <p className="heatmap-empty">还没有提交记录，先在本地或 GitHub 提交一次文章试试。</p>
                )}
            </div>
        </section>
    );
}