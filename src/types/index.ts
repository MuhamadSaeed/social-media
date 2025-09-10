export interface Author {
  id: number;
  profile_image: string | null | {};
  username: string;
}

export interface Comment {
  id: number;
  body: string;
  author: Author;
}

export interface Post {
  id: number;
  title: string;
  body: string;
  author: Author;
  image: string | null;
  created_at: string;
  comments_count: number;
  comments: Comment[]; 
}
export interface User {
  id: number;
  username: string;
  email: string;
  profile_image: string | null;
}