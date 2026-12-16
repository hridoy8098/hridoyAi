"use client";

import { Sparkles, ArrowRight, Clock } from "lucide-react";
import { ARTICLES } from "@/lib/data";

export default function BlogPage({ onAskAI, onNavigateSection }) {
  return (
    <div className="fullscreen-content blog-page">
      <div className="page-header-simple">
        <p className="page-description">Notes on building AI products, modern full-stack engineering and delightful interfaces.</p>
      </div>
      <div className="article-list">
        {ARTICLES.map((article, index) => (
          <article className="article-card" key={article.title}>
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
            <button type="button" className="article-read" onClick={() => onAskAI(`Tell me about ${article.title}`)}>
              Read <ArrowRight size={14} />
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}