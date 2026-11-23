'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface JsonSyntaxViewerProps {
  code: string;
  label?: string;
  maxHeightClass?: string;
}

/**
 * Visualiseur JSON avec coloration syntaxique token-par-token (aucun dangerouslySetInnerHTML).
 */
export function JsonSyntaxViewer({
  code,
  label,
  maxHeightClass = 'max-h-96',
}: JsonSyntaxViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const renderHighlightedLine = (line: string, lineIdx: number) => {
    const tokens: React.ReactNode[] = [];
    const regex =
      /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        tokens.push(
          <span key={`p-${lineIdx}-${lastIndex}`} className="text-slate-400">
            {line.slice(lastIndex, match.index)}
          </span>,
        );
      }

      if (match[1] !== undefined) {
        if (match[2]) {
          // Clé JSON
          tokens.push(
            <span key={`k-${lineIdx}-${match.index}`} className="text-sky-300">
              {match[1]}
            </span>,
          );
          tokens.push(
            <span key={`c-${lineIdx}-${match.index}`} className="text-slate-400">
              {match[2]}
            </span>,
          );
        } else {
          // Valeur string
          tokens.push(
            <span key={`s-${lineIdx}-${match.index}`} className="text-emerald-300">
              {match[1]}
            </span>,
          );
        }
      } else if (match[3] !== undefined) {
        // Booléen / null
        tokens.push(
          <span key={`b-${lineIdx}-${match.index}`} className="text-amber-300">
            {match[3]}
          </span>,
        );
      } else if (match[4] !== undefined) {
        // Nombre
        tokens.push(
          <span key={`n-${lineIdx}-${match.index}`} className="text-violet-300">
            {match[4]}
          </span>,
        );
      }

      lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
      tokens.push(
        <span key={`e-${lineIdx}-${lastIndex}`} className="text-slate-400">
          {line.slice(lastIndex)}
        </span>,
      );
    }

    return tokens.length > 0 ? tokens : line;
  };

  const lines = code.split('\n');

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-800/90 bg-slate-900/80 px-3.5 py-2">
        <span className="font-mono text-[11px] font-medium text-slate-400">
          {label ?? 'application/json'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:bg-slate-700"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
              <span className="text-emerald-300">Copié</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 text-slate-400" aria-hidden="true" />
              <span>Copier</span>
            </>
          )}
        </button>
      </div>
      <div className={`overflow-auto p-3.5 font-mono text-xs leading-relaxed ${maxHeightClass}`}>
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx}>
                <td className="w-8 select-none pr-3 text-right text-[11px] text-slate-600 tabular-nums">
                  {idx + 1}
                </td>
                <td className="whitespace-pre">{renderHighlightedLine(line, idx)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
