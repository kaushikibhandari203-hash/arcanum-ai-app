import React from 'react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

interface MatchInfo {
  type: 'bold' | 'italic' | 'break';
  index: number;
  length: number;
  text?: string;
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const renderContent = (text: string) => {
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
      const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
      const italicMatch = remaining.match(/\*(.+?)\*/);
      const lineBreakIdx = remaining.indexOf('\n');

      const candidates: MatchInfo[] = [];

      if (boldMatch && boldMatch.index !== undefined) {
        candidates.push({ type: 'bold', index: boldMatch.index, length: boldMatch[0].length, text: boldMatch[1] });
      }
      if (italicMatch && italicMatch.index !== undefined) {
        candidates.push({ type: 'italic', index: italicMatch.index, length: italicMatch[0].length, text: italicMatch[1] });
      }
      if (lineBreakIdx !== -1) {
        candidates.push({ type: 'break', index: lineBreakIdx, length: 1 });
      }

      if (candidates.length === 0) {
        parts.push(remaining);
        break;
      }

      const firstMatch = candidates.reduce((a, b) => (a.index < b.index ? a : b));

      if (firstMatch.index > 0) {
        parts.push(remaining.slice(0, firstMatch.index));
      }

      if (firstMatch.type === 'bold') {
        parts.push(<strong key={key++} className="text-cream-50 font-semibold">{firstMatch.text}</strong>);
      } else if (firstMatch.type === 'italic') {
        parts.push(<em key={key++} className="text-gold-300 italic">{firstMatch.text}</em>);
      } else if (firstMatch.type === 'break') {
        parts.push(<br key={key++} />);
      }

      remaining = remaining.slice(firstMatch.index + firstMatch.length);
    }

    return parts;
  };

  const paragraphs = content.split('\n\n');

  return (
    <div className={`leading-relaxed ${className}`}>
      {paragraphs.map((paragraph, i) => (
        <p key={i} className={i > 0 ? 'mt-3' : ''}>
          {renderContent(paragraph)}
        </p>
      ))}
    </div>
  );
}
