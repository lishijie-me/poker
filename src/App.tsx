import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { articleTree, articleMap, resolveImagePath } from './articleTree';
import { activityData } from './generated/activity';
import { FileTree } from './components/FileTree';
import { HeatmapView } from './components/HeatmapView';
import { PlanView } from './components/PlanView';
import { WeekCalendar } from './components/WeekCalendar';
import { plans, latestYear } from './plans';
import type { TreeNode } from './articleTree';
import './App.css';

type ViewMode = 'home' | 'article' | 'heatmap' | 'plan' | 'about';

const QUOTES = [
    '今天也要比昨天更清楚一点。',
    '慢慢来，比较快。',
    '把复杂问题拆开，就没有那么可怕。',
    '持续记录，就是持续思考。',
];

const GITHUB_URL = 'https://github.com/your-name/your-repo';

function getDailyQuote() {
    const day = Math.floor(Date.now() / 86400000);
    return QUOTES[day % QUOTES.length];
}

function findFileNodeByPath(nodes: TreeNode[], targetPath: string): TreeNode | null {
    for (const node of nodes) {
        if (node.type === 'file' && node.path === targetPath) {
            return node;
        }
        if (node.children) {
            const found = findFileNodeByPath(node.children, targetPath);
            if (found) return found;
        }
    }
    return null;
}

function App() {
    const [view, setView] = useState<ViewMode>('home');
    const [selectedNode, setSelectedNode] = useState<TreeNode | null>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const content = selectedNode ? articleMap.get(selectedNode.path) ?? '' : '';

    const handleSelectArticle = (node: TreeNode) => {
        setSelectedNode(node);
        setView('article');
        setMobileMenuOpen(false);
    };

    const handleOpenArticleByPath = (articlePath: string) => {
        const node = findFileNodeByPath(articleTree, articlePath);
        if (node) {
            handleSelectArticle(node);
        }
    };

    const goHome = () => {
        setView('home');
        setSelectedNode(null);
        setMobileMenuOpen(false);
    };

    // const goHeatmap = () => {
    //     setView('heatmap');
    //     setSelectedNode(null);
    //     setMobileMenuOpen(false);
    // };

    const goPlan = () => {
        setView('plan');
        setSelectedNode(null);
        setMobileMenuOpen(false);
    };

    const goAbout = () => {
        setView('about');
        setSelectedNode(null);
        setMobileMenuOpen(false);
    };

    return (
        <div className="app-shell">
            <header className="top-nav">
                <div className="nav-left">
                    <button
                        className="mobile-menu-btn"
                        onClick={() => setMobileMenuOpen(true)}
                        aria-label="打开文章目录"
                    >
                        ☰ 目录
                    </button>
                    <div className="nav-brand">📘 Poker</div>
                </div>

                <nav className="nav-actions">
                    <button
                        className={`nav-btn ${view === 'home' ? 'active' : ''}`}
                        onClick={goHome}
                    >
                        首页
                    </button>
                    {/*<button*/}
                    {/*    className={`nav-btn ${view === 'heatmap' ? 'active' : ''}`}*/}
                    {/*    onClick={goHeatmap}*/}
                    {/*>*/}
                    {/*    热力图*/}
                    {/*</button>*/}
                    <button
                        className={`nav-btn ${view === 'plan' ? 'active' : ''}`}
                        onClick={goPlan}
                    >
                        {latestYear}
                    </button>
                    <button
                        className={`nav-btn ${view === 'about' ? 'active' : ''}`}
                        onClick={goAbout}
                    >
                        关于
                    </button>
                </nav>
            </header>

            <div className="app-layout">
                <div
                    className={`sidebar-backdrop ${mobileMenuOpen ? 'show' : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                />

                <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
                    <div className="sidebar-header">
                        <div className="sidebar-title">📚 文章目录</div>
                        <button
                            className="sidebar-close-btn"
                            onClick={() => setMobileMenuOpen(false)}
                            aria-label="关闭目录"
                        >
                            ✕
                        </button>
                    </div>

                    <FileTree
                        nodes={articleTree}
                        selectedPath={view === 'article' ? selectedNode?.path : undefined}
                        onSelect={handleSelectArticle}
                    />
                </aside>

                <main className="content-area">
                    {view === 'home' && (
                        <section className="page-view home-view">
                            <WeekCalendar />
                            <div className="home-tip">
                                当前共收录 <strong>{articleMap.size}</strong> 篇文章。
                            </div>
                        </section>
                    )}

                    {view === 'heatmap' && (
                        <HeatmapView
                            days={activityData.days}
                            totalArticles={articleMap.size}
                            onOpenArticle={handleOpenArticleByPath}
                        />
                    )}

                    {view === 'plan' && <PlanView plans={plans} />}

                    {view === 'about' && (
                        <section className="page-view about-view">
                            <h1>关于</h1>

                            <p>
                                一名持续折腾技术与安全的研究者，喜欢把复杂问题拆开写清楚，
                                也关注长期训练与个人系统。
                            </p>

                            <h2>目前主要在做</h2>
                            <ul className="about-list">
                                <li>技术研发与系统底层</li>
                                <li>安全与漏洞防御</li>
                                <li>技术写作与知识沉淀</li>
                                <li>训练、健康与个人系统</li>
                            </ul>

                            <h2>联系</h2>
                            <p>可以通过底部 GitHub 链接找到我。</p>
                        </section>
                    )}

                    {view === 'article' && selectedNode && (
                        <article className="article-body">
                            <h1 className="article-title">{selectedNode.name}</h1>
                            <div className="article-markdown">
                                <ReactMarkdown
                                    components={{
                                        img: ({ src, alt, title }) => {
                                            const resolvedSrc =
                                                typeof src === 'string'
                                                    ? resolveImagePath(selectedNode.path, src)
                                                    : src;

                                            return <img src={resolvedSrc} alt={alt ?? ''} title={title} />;
                                        },
                                    }}
                                >
                                    {content}
                                </ReactMarkdown>
                            </div>
                        </article>
                    )}

                    {view === 'article' && !selectedNode && (
                        <div className="empty-tip">请从左侧选择一篇文章</div>
                    )}
                </main>
            </div>

            <footer className="app-footer">
                <span className="footer-quote">✦ {getDailyQuote()}</span>
                <a
                    className="footer-link"
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noreferrer"
                >
                    GitHub ↗
                </a>
            </footer>
        </div>
    );
}

export default App;