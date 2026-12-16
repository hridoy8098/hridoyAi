"use client";

import { Clock, ArrowRight } from "lucide-react";

interface ArticleCardProps {
  article: {
    title: string;
    tag: string;
    date: string;
    read: string;
    excerpt: string;
  };
  index?: number;
  onRead?: () => void;
}

export default function ArticleCard({ article, index = 0, onRead }: ArticleCardProps) {
  return (
    <article className="article-card">
      <div className={`article-number n${index + 1}`}>0{index + 1}</div>
      <div className="article-copy">
        <div className="article-meta">
          <span className="article-tag">{article.tag}</span>
          <span>{article.date}</span>
          <span>
            <Clock size={12} /> {article.read}
          </span>
        </div>
        <h3>{article.title}</h3>
        <p>{article.excerpt}</p>
      </div>
      {onRead && (
        <button type="button" className="article-read" onClick={onRead}>
          Read <ArrowRight size={14} />
        </button>
      )}
    </article>
  );
}