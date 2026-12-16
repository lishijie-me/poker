// src/articleTree.ts
const modules = import.meta.glob('./posts/**/*.md', {
    eager: true,
    query: '?raw',
    import: 'default',
});

const imageModules = import.meta.glob('./posts/**/*.{png,jpg,jpeg,gif,svg,webp}', {
    eager: true,
    query: '?url',
    import: 'default',
});

export const articleMap = new Map<string, string>();
for (const [path, content] of Object.entries(modules)) {
    const cleanPath = path.replace(/^\.\/posts\//, '');
    articleMap.set(cleanPath, content as string);
}

export const imageMap = new Map<string, string>();
for (const [path, url] of Object.entries(imageModules)) {
    const cleanPath = path.replace(/^\.\/posts\//, '');
    const nfcPath = cleanPath.normalize('NFC');
    imageMap.set(nfcPath, url as string);
    if (nfcPath !== cleanPath) {
        imageMap.set(cleanPath, url as string);
    }
}

function normalizeSlashes(p: string): string {
    return p.replace(/\\/g, '/');
}

function normalizePath(p: string): string {
    const parts = normalizeSlashes(p).split('/');
    const stack: string[] = [];

    for (const part of parts) {
        if (!part || part === '.') continue;
        if (part === '..') {
            stack.pop();
        } else {
            stack.push(part);
        }
    }

    return stack.join('/');
}

function safeDecode(p: string): string {
    try {
        return decodeURIComponent(p);
    } catch {
        return p;
    }
}

export function resolveImagePath(articlePath: string, imageSrc: string): string {
    if (!imageSrc) return imageSrc;

    // 外链、data URI、blob 不处理
    if (/^(https?:|data:|blob:|\/\/)/i.test(imageSrc)) {
        return imageSrc;
    }

    const articleDir = articlePath.split('/').slice(0, -1).join('/');
    const candidates = new Set<string>();

    for (const raw of [imageSrc, safeDecode(imageSrc)]) {
        const src = raw.replace(/\\/g, '/');

        let joined: string;
        if (src.startsWith('/')) {
            // 以 / 开头视为 posts 根目录相对路径
            joined = src.replace(/^\/+/, '');
        } else {
            joined = articleDir ? `${articleDir}/${src}` : src;
        }

        const normalized = normalizePath(joined);
        candidates.add(normalized.normalize('NFC'));
        candidates.add(normalized);
    }

    for (const key of candidates) {
        const found = imageMap.get(key);
        if (found) return found;
    }

    console.warn(
        `[image] 未找到图片: "${imageSrc}" (article: "${articlePath}")，已尝试: ${Array.from(candidates).join(' | ')}`
    );
    return imageSrc;
}

export interface TreeNode {
    name: string;
    fullName: string;
    path: string;
    type: 'file' | 'folder';
    children?: TreeNode[];
}

export function buildTree(filePaths: string[]): TreeNode[] {
    const root: TreeNode = {
        name: '',
        fullName: '',
        path: '',
        type: 'folder',
        children: [],
    };

    for (const filePath of filePaths) {
        const segments = filePath.split('/');
        let current = root;

        for (let i = 0; i < segments.length; i++) {
            const segment = segments[i];
            const isFile = i === segments.length - 1;
            const partialPath = segments.slice(0, i + 1).join('/');

            let child = current.children?.find(
                (c) => c.fullName === segment && (isFile ? c.type === 'file' : c.type === 'folder')
            );

            if (!child) {
                child = {
                    name: isFile ? segment.replace(/\.md$/i, '') : segment,
                    fullName: segment,
                    path: partialPath,
                    type: isFile ? 'file' : 'folder',
                    children: isFile ? undefined : [],
                };
                current.children?.push(child);
            }

            current = child;
        }
    }

    const sortTree = (nodes: TreeNode[]) => {
        nodes.sort((a, b) => {
            if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
            return a.name.localeCompare(b.name, 'zh-CN', {
                numeric: true,
                sensitivity: 'base',
            });
        });
        nodes.forEach((n) => n.children && sortTree(n.children));
    };

    sortTree(root.children || []);
    return root.children || [];
}

export const articleTree = buildTree(Array.from(articleMap.keys()));