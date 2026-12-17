import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'src', 'generated');
const outFile = path.join(outDir, 'activity.ts');

const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

/** @type {Map<string, Set<string>>} */
const dayMap = new Map();

try {
    // core.quotepath=false 保证中文路径不被转义
    const output = execFileSync(
        'git',
        [
            '-c',
            'core.quotepath=false',
            'log',
            '--pretty=format:@@@%cI',
            '--name-only',
            '--',
            'src/posts',
        ],
        { cwd: root, encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 }
    );

    let currentDate = null;

    for (const rawLine of output.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line) continue;

        if (line.startsWith('@@@')) {
            const iso = line.slice(3);
            const date = new Date(iso);
            currentDate = Number.isNaN(date.getTime()) ? null : formatter.format(date);
            continue;
        }

        if (!currentDate) continue;

        const normalized = line.replace(/\\/g, '/');
        if (!/^src\/posts\/.+\.md$/i.test(normalized)) continue;

        const relPath = normalized.replace(/^src\/posts\//, '');
        if (!dayMap.has(currentDate)) {
            dayMap.set(currentDate, new Set());
        }
        dayMap.get(currentDate).add(relPath);
    }
} catch (err) {
    console.warn('[activity] 读取 git 历史失败，热力图将使用空数据：', err?.message || err);
}

const days = {};
for (const date of Array.from(dayMap.keys()).sort()) {
    const articles = Array.from(dayMap.get(date)).sort((a, b) =>
        a.localeCompare(b, 'zh-CN', { numeric: true, sensitivity: 'base' })
    );
    days[date] = {
        count: articles.length,
        articles,
    };
}

const content = `// 此文件由 scripts/generate-activity.mjs 自动生成，请勿手动修改
export interface ActivityDay {
  count: number;
  articles: string[];
}

export interface ActivityData {
  days: Record<string, ActivityDay>;
}

export const activityData: ActivityData = ${JSON.stringify({ days }, null, 2)};
`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, content, 'utf8');
console.log(`[activity] 已生成 ${outFile}，共 ${Object.keys(days).length} 个活跃日`);