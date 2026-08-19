export interface Comment {
  id: number;
  author_name: string;
  comment_text: string;
  created_at: string;
}

export interface Idea {
  id: number;
  title: string;
  description: string;
  likes: number;
  dislikes: number;
  created_at: string;
  updated_at: string;
  contributor_id: number;
  contributor_name: string;
  contributor_email: string;
  contributor_skills: string;
  contributor_experience: string;
  comments: Comment[];
}

export interface IdeaFormData {
  id?: number;
  title: string;
  description: string;
  contributor_name: string;
  contributor_email: string;
  contributor_skills: string;
  contributor_experience: string;
}
