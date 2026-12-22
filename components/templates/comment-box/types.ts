import type { JSONContent } from "@tiptap/core";

export interface CommentAuthor {
  avatar?: string;
  /** Petit badge à côté du nom (ex. « Équipe »). */
  badge?: string;
  description?: string;
  id: string;
  name: string;
}

export interface CommentReaction {
  count: number;
  emoji: string;
  reacted?: boolean;
}

export interface CommentReply {
  author: CommentAuthor;
  createdAt: string;
  content: JSONContent;
  id: string;
  reactions?: CommentReaction[];
  /** Fourni par le serveur (auteur de la publication, équipe…) ; sinon : seul l'auteur. */
  canDelete?: boolean;
}

export interface CommentItem extends CommentReply {
  replies?: CommentReply[];
}

export interface CommentBoxProps {
  className?: string;
  currentUser?: CommentAuthor;
  /** Texte affiché quand il n'y a encore aucun commentaire. */
  emptyText?: string;
  /** Remplace le champ de saisie (ex. invitation à se connecter). */
  footer?: React.ReactNode;
  /** Lecture seule : ni saisie, ni réponse, ni réaction. */
  readOnly?: boolean;
  /** Libellé du bouton d'envoi du champ principal (« Commenter » par défaut). */
  submitLabel?: string;
  initialComments?: CommentItem[];
  onDelete?: (id: string) => void;
  onPost?: (content: JSONContent, parentId?: string) => unknown;
  onReact?: (id: string, emoji: string) => void;
  /** Lakisaye : ajoute « Signaler » au menu des commentaires des autres membres. */
  onReport?: (comment: CommentReply) => void;
  placeholder?: string;
  title?: string;
  users?: CommentAuthor[];
}

export interface ThreadActions {
  currentUser: CommentAuthor;
  mentionable: CommentAuthor[];
  readOnly: boolean;
  post: (content: JSONContent, parentId?: string) => Promise<void>;
  react: (id: string, emoji: string) => void;
  remove: (id: string) => void;
  report?: (comment: CommentReply) => void;
}
