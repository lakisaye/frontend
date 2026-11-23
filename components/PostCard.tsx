'use client';

import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Flag,
  FolderGit2,
  Heart,
  MessageSquare,
  Send,
  Share2,
  Terminal,
  Webhook,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { CURRENT_USER, type PostItem } from '@/data/sangisaData';

export interface PostCommentItem {
  id: string;
  authorName: string;
  authorHandle: string;
  authorInitials: string;
  authorTone: 'blue' | 'orange' | 'slate' | 'emerald' | 'indigo' | 'amber';
  createdAt: string;
  content: string;
}

interface PostCardProps {
  post: PostItem;
  isLiked?: boolean;
  isSaved?: boolean;
  isFollowingAuthor?: boolean;
  isReported?: boolean;
  commentsList?: PostCommentItem[];
  onToggleLike?: (postId: string) => void;
  onToggleSave?: (postId: string) => void;
  onShare?: (postId: string) => void;
  onReport?: (postId: string, reason: string) => void;
  onAddComment?: (postId: string, content: string) => void;
  onToggleFollowAuthor?: (authorId: string, authorName: string) => void;
  onTagClick?: (tag: string) => void;
}

const REPORT_REASONS = [
  'Informations techniques obsolètes',
  'Lien cassé ou ressource inaccessible',
  'Spam ou auto-promotion excessive',
];

/**
 * Carte de publication interactive du fil d'actualité Sangisa.
 * Supporte réactions, commentaires en ligne, sauvegarde, partage, copie de code, suivi et signalement.
 */
export function PostCard({
  post,
  isLiked,
  isSaved,
  isFollowingAuthor,
  isReported,
  commentsList,
  onToggleLike,
  onToggleSave,
  onShare,
  onReport,
  onAddComment,
  onToggleFollowAuthor,
  onTagClick,
}: PostCardProps) {
  // États locaux de repli lorsque PostCard est utilisé seul (ex: page Profil)
  const [localLiked, setLocalLiked] = useState(false);
  const [localSaved, setLocalSaved] = useState(post.saved);
  const [localSharesDelta, setLocalSharesDelta] = useState(0);
  const [localFollowing, setLocalFollowing] = useState(Boolean(post.author.isFollowing));
  const [localReported, setLocalReported] = useState(false);
  const [localComments, setLocalComments] = useState<PostCommentItem[]>([]);

  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const liked = isLiked !== undefined ? isLiked : localLiked;
  const saved = isSaved !== undefined ? isSaved : localSaved;
  const following =
    isFollowingAuthor !== undefined ? isFollowingAuthor : localFollowing;
  const reported = isReported !== undefined ? isReported : localReported;

  const displayedComments = commentsList ?? localComments;
  const displayedLikes =
    post.likes + (isLiked !== undefined ? (isLiked ? 1 : 0) : localLiked ? 1 : 0);
  const displayedCommentsCount =
    post.comments + (commentsList ? Math.max(0, commentsList.length - 1) : localComments.length);
  const displayedShares = post.shares + (onShare ? 0 : localSharesDelta);

  const isOwnPost = post.author.id === CURRENT_USER.id;

  const handleLikeClick = () => {
    if (onToggleLike) {
      onToggleLike(post.id);
    } else {
      setLocalLiked((prev) => !prev);
    }
  };

  const handleSaveClick = () => {
    if (onToggleSave) {
      onToggleSave(post.id);
    } else {
      setLocalSaved((prev) => !prev);
    }
  };

  const handleShareClick = () => {
    if (onShare) {
      onShare(post.id);
    } else {
      setLocalSharesDelta((prev) => prev + 1);
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href).catch(() => {});
      }
    }
  };

  const handleFollowClick = () => {
    if (onToggleFollowAuthor) {
      onToggleFollowAuthor(post.author.id, post.author.name);
    } else {
      setLocalFollowing((prev) => !prev);
    }
  };

  const handleCommentSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = commentInput.trim();
    if (!trimmed) return;

    if (onAddComment) {
      onAddComment(post.id, trimmed);
    } else {
      setLocalComments((prev) => [
        ...prev,
        {
          id: `c-${Date.now()}`,
          authorName: CURRENT_USER.name,
          authorHandle: CURRENT_USER.handle,
          authorInitials: CURRENT_USER.initials,
          authorTone: CURRENT_USER.avatarTone,
          createdAt: 'À l’instant',
          content: trimmed,
        },
      ]);
    }
    setCommentInput('');
  };

  const handleCopyCode = () => {
    if (!post.codeSnippet) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(post.codeSnippet.code).catch(() => {});
    }
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleReportReason = (reason: string) => {
    if (onReport) {
      onReport(post.id, reason);
    } else {
      setLocalReported(true);
    }
    setReportOpen(false);
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300/90">
      {/* En-tête auteur + métadonnées textuelles */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <a href="/profile" className="shrink-0">
            <Avatar
              initials={post.author.initials}
              name={post.author.name}
              tone={post.author.avatarTone}
              size="md"
            />
          </a>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <a
                href="/profile"
                className="font-display text-sm font-semibold text-slate-900 hover:text-blue-700"
              >
                {post.author.name}
              </a>
              <span className="text-xs text-slate-500">{post.author.handle}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-xs text-slate-500">{post.author.organization}</span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
              <span className="font-medium text-blue-700">{post.typeLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{post.publishedAt}</span>
            </div>
          </div>
        </div>

        {!isOwnPost && (
          <button
            type="button"
            onClick={handleFollowClick}
            className={`whitespace-nowrap shrink-0 rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
              following
                ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {following ? 'Suivi' : 'Suivre'}
          </button>
        )}
      </div>

      {/* Corps du message */}
      <p className="mt-4 text-[15px] leading-relaxed text-slate-800">{post.content}</p>

      {/* Tags technologiques cliquables */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500">
        {post.tags.map((tag) =>
          onTagClick ? (
            <button
              key={tag}
              type="button"
              onClick={() => onTagClick(tag)}
              className="hover:text-blue-700 hover:underline transition-colors"
            >
              #{tag}
            </button>
          ) : (
            <a
              key={tag}
              href="/explore"
              className="hover:text-blue-700 transition-colors"
            >
              #{tag}
            </a>
          ),
        )}
      </div>

      {/* Bloc code technique optionnel avec copie rapide */}
      {post.codeSnippet && (
        <div className="mt-4 overflow-hidden rounded-lg bg-slate-950 text-slate-100">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-2 font-mono">
              <Terminal className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
              {post.codeSnippet.filename}
            </span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-slate-400">{post.codeSnippet.language}</span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200 transition-colors hover:bg-slate-700"
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                    <span>Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copier</span>
                  </>
                )}
              </button>
            </div>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
            <code>{post.codeSnippet.code}</code>
          </pre>
        </div>
      )}

      {/* Encart API exposée optionnel */}
      {post.embeddedApi && (
        <div className="mt-4 rounded-lg bg-slate-50 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Webhook className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                <span>API exposée</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-700">{post.embeddedApi.protocol}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{post.embeddedApi.version}</span>
                <span aria-hidden="true">·</span>
                <span>{post.embeddedApi.visibility}</span>
              </div>
              <h3 className="mt-1 font-display text-base font-semibold text-slate-900">
                <a href={`/apis/${post.embeddedApi.slug}`} className="hover:text-blue-700">
                  {post.embeddedApi.name}
                </a>
              </h3>
            </div>
            <a
              href={`/apis/${post.embeddedApi.slug}`}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 shadow-xs transition-colors hover:bg-blue-50"
            >
              <span>Documentation</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
          <p className="mt-2 text-sm text-slate-600">{post.embeddedApi.description}</p>
          <p className="mt-2 truncate font-mono text-xs text-slate-500">
            Base URL : {post.embeddedApi.baseUrl}
          </p>
        </div>
      )}

      {/* Encart projet technique optionnel */}
      {post.embeddedProject && (
        <div className="mt-4 rounded-lg bg-slate-50 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <FolderGit2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Réalisation</span>
                <span aria-hidden="true">·</span>
                <span>{post.embeddedProject.status}</span>
                <span aria-hidden="true">·</span>
                <span>{post.embeddedProject.stack}</span>
              </div>
              <h3 className="mt-1 font-display text-base font-semibold text-slate-900">
                <a href="/projects" className="hover:text-blue-700">
                  {post.embeddedProject.name}
                </a>
              </h3>
            </div>
            <a
              href="/projects"
              className="whitespace-nowrap shrink-0 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-100"
            >
              Voir le projet
            </a>
          </div>
          <p className="mt-2 text-sm text-slate-600">{post.embeddedProject.summary}</p>
        </div>
      )}

      {/* Barre d'interactions sociales interactive */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs text-slate-600 tabular-nums">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={handleLikeClick}
            aria-pressed={liked}
            className={`inline-flex items-center gap-1.5 transition-colors ${
              liked ? 'font-semibold text-orange-600' : 'hover:text-orange-600'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${liked ? 'fill-orange-600 text-orange-600' : 'text-orange-600'}`}
              aria-hidden="true"
            />
            <span>{displayedLikes} J&apos;aime</span>
          </button>
          <button
            type="button"
            onClick={() => setCommentsOpen((prev) => !prev)}
            aria-expanded={commentsOpen}
            className={`inline-flex items-center gap-1.5 transition-colors ${
              commentsOpen ? 'font-semibold text-blue-700' : 'hover:text-blue-700'
            }`}
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>{displayedCommentsCount} Commentaires</span>
          </button>
          <button
            type="button"
            onClick={handleShareClick}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-slate-900"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>{displayedShares} Partages</span>
          </button>
        </div>

        <div className="relative flex items-center gap-3">
          <button
            type="button"
            onClick={handleSaveClick}
            aria-pressed={saved}
            aria-label="Enregistrer la publication"
            className={`inline-flex items-center gap-1 transition-colors ${
              saved ? 'font-semibold text-blue-700' : 'hover:text-slate-900'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${saved ? 'fill-blue-700 text-blue-700' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">
              {saved ? 'Enregistré' : 'Enregistrer'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => !reported && setReportOpen((prev) => !prev)}
            aria-label={reported ? 'Publication signalée' : 'Signaler'}
            title={reported ? 'Signalement enregistré' : 'Signaler cette publication'}
            className={`inline-flex items-center gap-1 transition-colors ${
              reported ? 'text-rose-600' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {reportOpen && (
            <div className="absolute right-0 bottom-7 z-20 w-64 rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
              <p className="text-xs font-semibold text-slate-900">
                Signaler cette publication
              </p>
              <div className="mt-2 space-y-1">
                {REPORT_REASONS.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => handleReportReason(reason)}
                    className="block w-full rounded px-2 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100"
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tiroir de commentaires en ligne */}
      {commentsOpen && (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          {displayedComments.length > 0 ? (
            <ul className="space-y-2.5">
              {displayedComments.map((comment) => (
                <li
                  key={comment.id}
                  className="flex items-start gap-2.5 rounded-lg bg-slate-50 px-3 py-2.5"
                >
                  <Avatar
                    initials={comment.authorInitials}
                    name={comment.authorName}
                    tone={comment.authorTone}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {comment.authorName}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {comment.authorHandle} · {comment.createdAt}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                      {comment.content}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">
              Soyez le premier à commenter cette publication.
            </p>
          )}

          <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
            <Avatar
              initials={CURRENT_USER.initials}
              name={CURRENT_USER.name}
              tone={CURRENT_USER.avatarTone}
              size="sm"
            />
            <input
              type="text"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Ajouter un commentaire technique..."
              aria-label="Ajouter un commentaire"
              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!commentInput.trim()}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              <Send className="h-3 w-3" aria-hidden="true" />
              <span>Envoyer</span>
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
