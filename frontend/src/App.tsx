import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, RefreshCw, Sparkles, X } from "lucide-react";
import type { Idea, IdeaFormData } from "./types";
import { IdeaCard } from "./components/IdeaCard";
import { IdeaFormModal } from "./components/IdeaFormModal";
import { Dharmachakra } from "./components/BuddhistIcon";

const API_URL = import.meta.env.VITE_API_URL || "/api/ideas.php";

const fetchIdeas = async (): Promise<Idea[]> => {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error("Failed to fetch ideas");
  return res.json();
};

const saveIdeaApi = async (formData: IdeaFormData): Promise<any> => {
  const isEdit = !formData.id ? false : true;
  const url = isEdit ? API_URL : `${API_URL}?action=create`;
  const method = isEdit ? "PUT" : "POST";

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });

  if (!res.ok) {
    const err: any = await res.json();
    throw new Error(err?.error || "Failed to save idea");
  }
  return res.json();
};

const deleteIdeaApi = async (id: number): Promise<any> => {
  const res = await fetch(`${API_URL}?id=${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete idea");
  return res.json();
};

const sendReactionApi = async ({
  ideaId,
  type,
}: {
  ideaId: number;
  type: "like" | "dislike";
}): Promise<any> => {
  const res = await fetch(`${API_URL}?action=reaction`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idea_id: ideaId, type }),
  });
  if (!res.ok) throw new Error("Failed to submit reaction");
  return res.json();
};

const addCommentApi = async ({
  ideaId,
  author,
  text,
}: {
  ideaId: number;
  author: string;
  text: string;
}): Promise<any> => {
  const res = await fetch(`${API_URL}?action=comment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idea_id: ideaId,
      author_name: author,
      comment_text: text,
    }),
  });
  if (!res.ok) throw new Error("Failed to post comment");
  return res.json();
};

export default function App() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<Idea | null>(null);

  const {
    data: ideas = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<Idea[]>({
    queryKey: ["ideas"],
    queryFn: fetchIdeas,
  });

  const saveMutation = useMutation({
    mutationFn: saveIdeaApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ideas"] });
      setIsModalOpen(false);
      setEditingIdea(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteIdeaApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ideas"] });
    },
  });

  const reactionMutation = useMutation({
    mutationFn: sendReactionApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ideas"] });
    },
  });

  const commentMutation = useMutation({
    mutationFn: addCommentApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ideas"] });
    },
  });

  const handleOpenCreateModal = () => {
    setEditingIdea(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (idea: Idea) => {
    setEditingIdea(idea);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this idea?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleFormSubmit = (data: IdeaFormData) => {
    saveMutation.mutate(data);
  };

  const handleReaction = (ideaId: number, type: "like" | "dislike") => {
    reactionMutation.mutate({ ideaId, type });
  };

  const handleAddComment = async (
    ideaId: number,
    author: string,
    text: string,
  ) => {
    await commentMutation.mutateAsync({ ideaId, author, text });
  };

  const filteredIdeas = ideas.filter((idea) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      idea.title.toLowerCase().includes(q) ||
      idea.description.toLowerCase().includes(q) ||
      idea.contributor_name.toLowerCase().includes(q) ||
      idea.contributor_email.toLowerCase().includes(q) ||
      (idea.contributor_skills && idea.contributor_skills.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-bg-page text-text-main flex flex-col font-sans">
      {/* Header */}
      <header className="border-b border-border-subtle bg-bg-elevated/90 backdrop-blur-md sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-btn text-brand-btn-text flex items-center justify-center shadow-md shadow-black/10">
              <Dharmachakra size={20} strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold tracking-tight text-text-main flex items-center gap-2">
                IdeaBank
                <span className="text-[11px] font-sans font-medium px-2.5 py-0.5 rounded-full bg-badge-bg text-badge-text border border-badge-border">
                  Warm Parchment
                </span>
              </h1>
              <p className="text-xs text-text-dim">
                Cultivate, iterate & share innovative concepts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-72">
              <Search
                className="absolute left-3 top-2.5 text-text-dim"
                size={15}
              />
              <input
                type="text"
                placeholder="Search ideas, skills, authors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-xs bg-bg-surface border border-border-main rounded-xl text-text-main placeholder-text-dim focus:outline-none focus:border-border-hover shadow-xs transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-2.5 text-text-dim hover:text-text-main p-0.5 rounded-full transition"
                  title="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* New Idea Button */}
            <button
              onClick={handleOpenCreateModal}
              className="px-4 py-2 bg-brand-btn hover:bg-brand-btn-hover text-brand-btn-text border border-brand-btn-border rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm shadow-black/10 transition active:scale-95 whitespace-nowrap"
            >
              <Plus size={15} />
              <span>New Idea</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24 text-text-dim gap-3">
            <RefreshCw className="animate-spin text-brand-btn" size={28} />
            <p className="text-sm">Loading thoughts from database...</p>
          </div>
        )}

        {isError && (
          <div className="bg-alert-bg border border-alert-border text-alert-text p-6 rounded-2xl text-center my-8 max-w-md mx-auto shadow-md">
            <p className="font-bold text-base mb-1.5">Could not connect to backend</p>
            <p className="text-xs mb-4 opacity-90">
              Please ensure the Hostinger PHP backend is active.
            </p>
            <button
              onClick={() => refetch()}
              className="px-4 py-2 bg-brand-btn hover:bg-brand-btn-hover text-brand-btn-text rounded-xl text-xs font-semibold transition"
            >
              Try Again
            </button>
          </div>
        )}

        {!isLoading && !isError && (
          <>
            {filteredIdeas.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredIdeas.map((idea) => (
                  <IdeaCard
                    key={idea.id}
                    idea={idea}
                    onEdit={handleOpenEditModal}
                    onDelete={handleDelete}
                    onReaction={handleReaction}
                    onAddComment={handleAddComment}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-bg-surface border border-dashed border-border-main rounded-3xl p-8 max-w-md mx-auto shadow-xs">
                <Sparkles className="mx-auto text-brand-btn mb-3" size={32} />
                <h3 className="text-base font-serif font-bold text-text-main mb-1">
                  No Ideas Found
                </h3>
                <p className="text-xs text-text-dim mb-6 leading-relaxed">
                  {searchQuery
                    ? "No ideas matched your search criteria."
                    : "Be the first to submit a concept to the platform!"}
                </p>
                <button
                  onClick={handleOpenCreateModal}
                  className="px-5 py-2.5 bg-brand-btn hover:bg-brand-btn-hover text-brand-btn-text border border-brand-btn-border rounded-xl text-xs font-semibold transition shadow-sm"
                >
                  Create First Idea
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Idea Form Modal */}
      <IdeaFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editingIdea}
        isSubmitting={saveMutation.isPending}
      />
    </div>
  );
}
