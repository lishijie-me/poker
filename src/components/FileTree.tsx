// src/components/FileTree.tsx
import { useState } from 'react';
import type { TreeNode } from '../articleTree';

interface FileTreeProps {
    nodes: TreeNode[];
    selectedPath?: string;
    onSelect: (node: TreeNode) => void;
}

export function FileTree({ nodes, selectedPath, onSelect }: FileTreeProps) {
    return (
        <ul className="tree-list">
            {nodes.map((node) => (
                <FileTreeNode
                    key={node.path}
                    node={node}
                    selectedPath={selectedPath}
                    onSelect={onSelect}
                />
            ))}
        </ul>
    );
}

function FileTreeNode({
                          node,
                          selectedPath,
                          onSelect,
                      }: {
    node: TreeNode;
    selectedPath?: string;
    onSelect: (node: TreeNode) => void;
}) {
    const [open, setOpen] = useState(false);
    const isFolder = node.type === 'folder';
    const isActive = node.type === 'file' && node.path === selectedPath;

    return (
        <li>
            <div
                className={`tree-row ${isActive ? 'active' : ''}`}
                onClick={() => {
                    if (isFolder) setOpen(!open);
                    else onSelect(node);
                }}
            >
                {/* 箭头占位列：文件也保留同宽占位，保证对齐 */}
                <span className="tree-arrow">
          {isFolder ? (open ? '▾' : '▸') : ''}
        </span>

                {/* 固定尺寸图标 */}
                <span className="tree-icon">
          {isFolder ? (
              <FolderIcon open={open} />
          ) : (
              <FileIcon />
          )}
        </span>

                <span className="tree-label" title={node.name}>
          {node.name}
        </span>
            </div>

            {isFolder && open && node.children && node.children.length > 0 && (
                <div className="tree-children">
                    <FileTree
                        nodes={node.children}
                        selectedPath={selectedPath}
                        onSelect={onSelect}
                    />
                </div>
            )}
        </li>
    );
}

function FolderIcon({ open }: { open: boolean }) {
    return (
        <svg viewBox="0 0 20 20" width="15" height="15" fill="none">
            {open ? (
                <path
                    d="M2.5 6.2A1.7 1.7 0 0 1 4.2 4.5h3.3l1.5 1.7h6.8a1.7 1.7 0 0 1 1.7 1.7v.6H4.3L2.5 14.2V6.2Z"
                    fill="#f5c451"
                />
            ) : (
                <path
                    d="M2.5 5.7A1.7 1.7 0 0 1 4.2 4h3.4l1.5 1.7h6.7a1.7 1.7 0 0 1 1.7 1.7v6.2a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7V5.7Z"
                    fill="#f5c451"
                />
            )}
            <path
                d="M2.5 7.2h15v7.1a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7V7.2Z"
                fill="#fbe08b"
            />
        </svg>
    );
}

function FileIcon() {
    return (
        <svg viewBox="0 0 20 20" width="14" height="14" fill="none">
            <path
                d="M5 2.8h6l4 4v10.4H5V2.8Z"
                fill="#fff"
                stroke="#9ca3af"
                strokeWidth="1.3"
                strokeLinejoin="round"
            />
            <path d="M11 2.8v4h4" stroke="#9ca3af" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
    );
}