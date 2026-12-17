"use client";

import { Sparkles, ArrowRight, Clock } from "lucide-react";
import { ARTICLES } from "@/lib/data";
import PageHero from "@/components/layout/PageHero";
import SectionReveal from "@/components/ui/SectionReveal";
import SectionTitle from "@/components/ui/SectionTitle";
import ArticleCard from "@/components/ui/ArticleCard";

export default function BlogPage({ onAskAI, onNavigateSection }) {
  return (
    <div className="fullscreen-content blog-page">
      <PageHero
        title="Blog & Articles"
        subtitle="Notes on building AI products, modern full-stack engineering and delightful interfaces"
      />

      <SectionReveal delay={100}>
        <div className="article-list stagger-children">
          {ARTICLES.map((article, index) => (
            <ArticleCard key={article.title} article={article} index={index} />
          ))}
        </div>
      </SectionReveal>
    </div>
  );
}







