export interface PlanDoc {
    year: number;
    raw: string;
}

const planModules = import.meta.glob('./*.md', {
    eager: true,
    query: '?raw',
    import: 'default',
});

export const plans: PlanDoc[] = Object.entries(planModules)
    .map(([path, raw]) => {
        const match = path.match(/(\d{4})\.md$/i);
        const year = match ? Number(match[1]) : 0;
        return {
            year,
            raw: raw as string,
        };
    })
    .filter((p) => p.year > 0)
    .sort((a, b) => b.year - a.year);

export const latestYear = plans[0]?.year ?? new Date().getFullYear();