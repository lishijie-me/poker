import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { articleTree, articleMap, resolveImagePath } from './articleTree';
import { FileTree } from './components/FileTree';
import type { TreeNode } from './articleTree';
import './App.css';

type ViewMode = 'home' | 'article' | 'about';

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

    const goHome = () => {
        setView('home');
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
                    <div className="nav-brand">📘 Poker Knowledge</div>
                </div>

                <nav className="nav-actions">
                    <button
                        className={`nav-btn ${view === 'home' ? 'active' : ''}`}
                        onClick={goHome}
                    >
                        首页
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
                            <h1>欢迎来到我的知识库</h1>
                            <p>
                                这里按文件夹整理了我的文章与笔记。从左侧目录选择一篇文章开始阅读，
                                也可以先看看「关于」了解这个站点。
                            </p>
                            <div className="home-tip">
                                当前共收录 <strong>{articleMap.size}</strong> 篇文章。
                            </div>
                        </section>
                    )}

                    {view === 'about' && (
                        <section className="page-view about-view">
                            <h1>关于</h1>
                            <p>
                                这里是我的个人知识库，用于归档技术研究、安全笔记与长期思考。
                                内容按主题文件夹组织，保持原始 Markdown 与图片绑定，方便迁移和复用。
                            </p>

                            <div className="about-grid">
                                <div className="about-card">
                                    <h3>01 核心</h3>
                                    <p>愿景、审美与做事原则。</p>
                                </div>
                                <div className="about-card">
                                    <h3>02 RFE Tech</h3>
                                    <p>技术研发、系统与底层相关笔记。</p>
                                </div>
                                <div className="about-card">
                                    <h3>03 CVE Defense</h3>
                                    <p>漏洞分析、安全防御与分类研究。</p>
                                </div>
                                <div className="about-card">
                                    <h3>04 Output</h3>
                                    <p>文章输出、术语表与专题整理。</p>
                                </div>
                                <div className="about-card">
                                    <h3>05 Poker G</h3>
                                    <p>训练、饮食、健身与个人手册。</p>
                                </div>
                            </div>

                            <h2>关于作者</h2>
                            <p>
                                一名持续折腾技术与安全的研究者，喜欢把复杂问题拆开写清楚，
                                也关注长期训练与个人系统。
                            </p>

                            <h2>联系</h2>
                            <p>
                                可以通过底部 GitHub 链接找到我。后续也可以补上邮箱或其他平台。
                            </p>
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