import ReactMarkdown from 'react-markdown';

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

interface Props {
    raw: string;
}

function parsePlan(raw: string): ParsedPlan {
    const lines = raw.replace(/\r\n/g, '\n').split('\n');

    let title = '';
    let keywords = '';
    const sections: PlanSection[] = [];

    let currentSection: PlanSection | null = null;
    let inKeywordsBlock = false;

    for (const line of lines) {
        const trimmed = line.trim();

        if (!trimmed) {
            inKeywordsBlock = false;
            continue;
        }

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
            inKeywordsBlock = false;
            continue;
        }

        if (/^关键词[:：]/.test(trimmed)) {
            keywords = trimmed.replace(/^关键词[:：]\s*/, '');
            continue;
        }

        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            const item = trimmed.replace(/^[-*]\s+/, '');
            if (currentSection) {
                currentSection.items.push(item);
            }
            continue;
        }

        // 没有归入当前 section 的普通说明文字（例如关键词下一行续写）
        if (!currentSection) {
            inKeywordsBlock = true;
            if (keywords) {
                keywords += ' ' + trimmed;
            } else {
                keywords = trimmed;
            }
        } else {
            currentSection.items.push(trimmed);
        }

        if (inKeywordsBlock) {
            // 目前只是防止空行后丢失，不需要额外动作
        }
    }

    return { title, keywords, sections };
}

function renderItemText(item: string) {
    const match = item.match(/^([^：:]{1,12})[：:]\s*(.+)$/);
    if (!match) {
        return <>{item}</>;
    }

    return (
        <>
            <strong className="plan-item-prefix">{match[1]}：</strong>
            <ReactMarkdown>{match[2]}</ReactMarkdown>
        </>
    );
}

export function PlanView({ raw }: Props) {
    const plan = parsePlan(raw);

    return (
        <section className="page-view plan-view">
            <h1>{plan.title || '计划'}</h1>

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
        </section>
    );
}