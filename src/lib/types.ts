
export interface User {
  username: string;
  name?: string;
  password?: string;
  bio?: string;
  description?: string;
  profilePictures?: string[];
  role?: 'user' | 'admin';
}

export interface Post {
  id: string;
  author: string;
  text?: string;
  imageUrls?: string[];
  createdAt: string;
  parentId?: string | null;
  likes?: string[];
  isAnonymous?: boolean;
}

export interface Hotspot {
  id: string;
  author: string;
  location: string;
  description: string;
  createdAt: string;
  attendees?: string[];
}

export interface Message {
  id: string;
  from: string;
  to: string;
  text?: string;
  imageUrl?: string;
  createdAt: string;
  read: boolean;
}

export interface Conversation {
    participant: User;
    lastMessage: Message;
}
