import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, MessageSquare, Edit2, Trash2, Mail, Briefcase, Wrench, Send, ChevronDown, ChevronUp } from 'lucide-react';
import type { Idea } from '../types';

interface IdeaCardProps {
  idea: Idea;
  onEdit: (idea: Idea) => void;
  onDelete: (id: number) => void;
  onReaction: (ideaId: number, type: 'like' | 'dislike') => void;
  onAddComment: (ideaId: number, author: string, text: string) => void;
}

export const IdeaCard: React.FC<IdeaCardProps> = ({
  idea,
  onEdit,
  onDelete,
  onReaction,
  onAddComment,
}) => {
  const [showComments, setShowComments] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !commentText.trim()) return;

    setIsSubmittingComment(true);
    await onAddComment(idea.id, authorName, commentText);
    setCommentText('');
    setIsSubmittingComment(false);
  };

  return (
    <div className="bg-bg-surface border border-border-main hover:border-border-hover rounded-2xl p-6 shadow-md transition-all duration-200 flex flex-col justify-between">
      <div>
        {/* Header & Action Buttons */}
        <div className="flex justify-between items-start gap-4 mb-4">
          <h2 className="text-lg font-bold text-text-main tracking-tight leading-snug">
            {idea.title}
          </h2>
          <div className="flex items-center gap-1 bg-bg-subtle p-1 rounded-xl border border-border-subtle">
            <button
              onClick={() => onEdit(idea)}
              className="p-1.5 text-text-dim hover:text-text-main hover:bg-chip-bg rounded-lg transition"
              title="Edit Idea"
            >
              <Edit2 size={15} />
            </button>
            <button
              onClick={() => onDelete(idea.id)}
              className="p-1.5 text-text-dim hover:text-alert-text hover:bg-alert-bg/50 rounded-lg transition"
              title="Delete Idea"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        {/* Idea Description HTML Render */}
        <div 
          className="text-text-body text-sm mb-5 prose prose-stone max-w-none bg-bg-subtle p-4 rounded-xl border border-border-subtle leading-relaxed"
          dangerouslySetInnerHTML={{ __html: idea.description }}
        />

        {/* Contributor Metadata Card */}
        <div className="bg-bg-subtle border border-border-subtle p-4 rounded-xl mb-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-brand-btn text-brand-btn-text flex items-center justify-center font-bold text-xs shadow-sm">
                {idea.contributor_name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-text-dim font-semibold">Contributor</div>
                <div className="text-sm font-semibold text-text-main">{idea.contributor_name}</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-text-dim bg-bg-surface px-2.5 py-1 rounded-full border border-border-subtle">
              <Mail size={12} className="text-text-dim" />
              <span>{idea.contributor_email}</span>
            </div>
          </div>

          {/* Contributor Skills */}
          {idea.contributor_skills && (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-text-dim mb-1">
                <Wrench size={12} />
                <span>Skills</span>
              </div>
              <div 
                className="text-xs text-text-body prose prose-xs prose-stone max-w-none pl-3 border-l-2 border-border-subtle"
                dangerouslySetInnerHTML={{ __html: idea.contributor_skills }}
              />
            </div>
          )}

          {/* Contributor Experience */}
          {idea.contributor_experience && (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-text-dim mb-1">
                <Briefcase size={12} />
                <span>Experience</span>
              </div>
              <div 
                className="text-xs text-text-body prose prose-xs prose-stone max-w-none pl-3 border-l-2 border-border-subtle"
                dangerouslySetInnerHTML={{ __html: idea.contributor_experience }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Footer: Reactions & Comments toggle */}
      <div>
        <div className="flex items-center justify-between border-t border-border-subtle pt-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onReaction(idea.id, 'like')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-chip-bg hover:bg-chip-hover text-chip-text border border-chip-border font-semibold text-xs transition active:scale-95"
            >
              <ThumbsUp size={14} />
              <span>{idea.likes}</span>
            </button>
            <button
              onClick={() => onReaction(idea.id, 'dislike')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-chip-bg hover:bg-chip-hover text-chip-text border border-chip-border font-semibold text-xs transition active:scale-95"
            >
              <ThumbsDown size={14} />
              <span>{idea.dislikes}</span>
            </button>
          </div>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 text-xs font-semibold text-text-dim hover:text-text-main transition"
          >
            <MessageSquare size={14} />
            <span>Comments ({idea.comments?.length || 0})</span>
            {showComments ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        {/* Collapsible Comments Section */}
        {showComments && (
          <div className="mt-4 pt-4 border-t border-border-subtle space-y-3">
            <form onSubmit={handleCommentSubmit} className="space-y-2">
              <input
                type="text"
                placeholder="Your Name"
                value={authorName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAuthorName(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-border-main rounded-lg bg-bg-surface text-text-main placeholder-text-dim focus:outline-none focus:border-border-hover"
                required
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCommentText(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs border border-border-main rounded-lg bg-bg-surface text-text-main placeholder-text-dim focus:outline-none focus:border-border-hover"
                  required
                />
                <button
                  type="submit"
                  disabled={isSubmittingComment}
                  className="px-3 py-1.5 bg-brand-btn text-brand-btn-text rounded-lg text-xs font-semibold hover:bg-brand-btn-hover disabled:opacity-50 flex items-center gap-1 transition"
                >
                  <Send size={12} />
                  <span>Post</span>
                </button>
              </div>
            </form>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {idea.comments && idea.comments.length > 0 ? (
                idea.comments.map((comment) => (
                  <div key={comment.id} className="bg-bg-subtle p-2.5 rounded-lg border border-border-subtle">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-text-main">{comment.author_name}</span>
                      <span className="text-[10px] text-text-dim">{new Date(comment.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-text-body">{comment.comment_text}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-text-dim text-center py-2">No comments yet. Share your thoughts!</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
