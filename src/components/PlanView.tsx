import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import type { PlanDoc } from '../plans';

interface PlanSection {
    number: string;
    title: string;
    items: string[];
}

interface ParsedPlan {
    title: string;
    keywords: string;
    sections: PlanSection[];
}

function parsePlan(raw: string): ParsedPlan {
    const lines = raw.replace(/\r\n/g, '\n').split('\n');
    let title = '';
    let keywords = '';
    const sections: PlanSection[] = [];
    let currentSection: PlanSection | null = null;

    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        if (trimmed.startsWith('# ')) {
            title = trimmed.slice(2).trim();
            continue;
        }

        const h2Match = trimmed.match(/^##\s+(.+)$/);
        if (h2Match) {
            const heading = h2Match[1].trim();
            const numMatch = heading.match(/^(\d+)[.、\s]+(.+)$/);
            currentSection = {
                number: numMatch ? numMatch[1] : String(sections.length + 1).padStart(2, '0'),
                title: numMatch ? numMatch[2].trim() : heading,
                items: [],
            };
            sections.push(currentSection);
            continue;
        }

        if (/^关键词[:：]/.test(trimmed)) {
            keywords = trimmed.replace(/^关键词[:：]\s*/, '');
            continue;
        }

        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            const item = trimmed.replace(/^[-*]\s+/, '');
            if (currentSection) currentSection.items.push(item);
            continue;
        }

        if (!currentSection) {
            keywords = keywords ? `${keywords} ${trimmed}` : trimmed;
        } else {
            currentSection.items.push(trimmed);
        }
    }

    return { title, keywords, sections };
}

function renderItemText(item: string) {
    const match = item.match(/^([^：:]{1,12})[：:]\s*(.+)$/);
    if (!match) return <>{item}</>;

    return (
        <>
            <strong className="plan-item-prefix">{match[1]}：</strong>
            <ReactMarkdown>{match[2]}</ReactMarkdown>
        </>
    );
}

function PlanContent({ raw }: { raw: string }) {
    const plan = parsePlan(raw);

    if (plan.sections.length === 0) {
        return (
            <div className="article-markdown">
                <ReactMarkdown>{raw}</ReactMarkdown>
            </div>
        );
    }

    return (
        <>
            {plan.title && <h1>{plan.title}</h1>}

            {plan.keywords && (
                <div className="plan-keywords">
                    <span className="plan-keywords-label">关键词</span>
                    <span>{plan.keywords}</span>
                </div>
            )}

            <div className="plan-list">
                {plan.sections.map((section) => (
                    <article className="plan-card" key={`${section.number}-${section.title}`}>
                        <div className="plan-card-head">
                            <span className="plan-number">{section.number}</span>
                            <h2 className="plan-card-title">{section.title}</h2>
                        </div>

                        {section.items.length > 0 && (
                            <ul className="plan-items">
                                {section.items.map((item, idx) => (
                                    <li key={idx}>{renderItemText(item)}</li>
                                ))}
                            </ul>
                        )}
                    </article>
                ))}
            </div>
        </>
    );
}

interface Props {
    plans: PlanDoc[];
}

export function PlanView({ plans }: Props) {
    const [openYears, setOpenYears] = useState<Record<number, boolean>>({});

    if (plans.length === 0) {
        return <section className="page-view plan-view"><p>暂无计划文档。</p></section>;
    }

    const [latest, ...history] = plans;

    const toggleYear = (year: number) => {
        setOpenYears((prev) => ({ ...prev, [year]: !prev[year] }));
    };

    return (
        <section className="page-view plan-view">
            <PlanContent raw={latest.raw} />

            {history.length > 0 && (
                <div className="plan-history">
                    <div className="plan-history-divider">
                        <span>历史年份</span>
                    </div>

                    {history.map((doc) => {
                        const parsed = parsePlan(doc.raw);
                        const heading = parsed.title || `${doc.year} 历史记录`;
                        const isOpen = Boolean(openYears[doc.year]);

                        return (
                            <div className="plan-history-item" key={doc.year}>
                                <button
                                    type="button"
                                    className="plan-history-toggle"
                                    onClick={() => toggleYear(doc.year)}
                                >
                                    <span className={`plan-history-arrow ${isOpen ? 'open' : ''}`}>▸</span>
                                    <span>{heading}</span>
                                </button>

                                {isOpen && (
                                    <div className="plan-history-content">
                                        <PlanContent raw={doc.raw} />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}