
"use client";

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import type { User, Post, Hotspot, Message } from '@/lib/types';
import { seedData, seedUsers } from '@/lib/seed-data';

const APP_STATE_KEY = 'flare-app-state';

// 1. State and Action Types
interface AuthState {
  users: User[];
  posts: Post[];
  hotspots: Hotspot[];
  messages: Message[];
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

type Action =
  | { type: 'INITIALIZE_STATE'; payload: Partial<AuthState> }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User } }
  | { type: 'LOGOUT' }
  | { type: 'SIGNUP_SUCCESS'; payload: { user: User } }
  | { type: 'UPDATE_USER'; payload: { updatedUser: User } }
  | { type: 'DELETE_USER'; payload: { username: string } }
  | { type: 'ADD_POST'; payload: { post: Post } }
  | { type: 'UPDATE_POST'; payload: { updatedPost: Post } }
  | { type: 'DELETE_POST'; payload: { postId: string } }
  | { type: 'LIKE_POST'; payload: { postId: string; username: string } }
  | { type: 'ADD_HOTSPOT'; payload: { hotspot: Hotspot } }
  | { type: 'TOGGLE_HOTSPOT_ATTENDANCE'; payload: { hotspotId: string, username: string } }
  | { type: 'ADD_MESSAGE'; payload: { message: Message } }
  | { type: 'MARK_CONVERSATION_AS_READ'; payload: { participantUsername: string, currentUsername: string } };

// 2. Reducer function
const authReducer = (state: AuthState, action: Action): AuthState => {
  switch (action.type) {
    case 'INITIALIZE_STATE':
      return { ...state, ...action.payload, isLoading: false };
    case 'LOGIN_SUCCESS':
        const userInState = state.users.find(u => u.username === action.payload.user.username);
        if (userInState) {
            const users = state.users.map(u => u.username === action.payload.user.username ? action.payload.user : u);
            return { ...state, users, currentUser: action.payload.user, isAuthenticated: true };
        }
        return { ...state, users: [...state.users, action.payload.user], currentUser: action.payload.user, isAuthenticated: true };
    case 'LOGOUT':
      return { ...state, currentUser: null, isAuthenticated: false };
    case 'SIGNUP_SUCCESS':
        const newUser = { ...action.payload.user };
        return { ...state, users: [...state.users, newUser] };
    case 'UPDATE_USER': {
      const { updatedUser } = action.payload;
      return {
        ...state,
        users: state.users.map(u => (u.username === updatedUser.username ? updatedUser : u)),
        currentUser: state.currentUser?.username === updatedUser.username ? updatedUser : state.currentUser,
      };
    }
    case 'DELETE_USER': {
        const { username } = action.payload;
        if (state.currentUser?.username === username && state.currentUser?.role === 'admin') {
            return state;
        }
        return {
            ...state,
            users: state.users.filter(u => u.username !== username),
            posts: state.posts.filter(p => p.author !== username),
            hotspots: state.hotspots.filter(h => h.author !== username),
            messages: state.messages.filter(m => m.from !== username && m.to !== username),
            currentUser: state.currentUser?.username === username ? null : state.currentUser,
            isAuthenticated: state.currentUser?.username === username ? false : state.isAuthenticated,
        };
    }
    case 'ADD_POST':
      return { ...state, posts: [action.payload.post, ...state.posts] };
    case 'UPDATE_POST':
        return { 
            ...state, 
            posts: state.posts.map(p => p.id === action.payload.updatedPost.id ? action.payload.updatedPost : p)
        };
    case 'DELETE_POST':
        return { ...state, posts: state.posts.filter(p => p.id !== action.payload.postId) };
    case 'LIKE_POST':
        return {
            ...state,
            posts: state.posts.map(p => {
                if (p.id === action.payload.postId) {
                    const likes = p.likes || [];
                    const hasLiked = likes.includes(action.payload.username);
                    if (hasLiked) {
                        return { ...p, likes: likes.filter(u => u !== action.payload.username) };
                    } else {
                        return { ...p, likes: [...likes, action.payload.username] };
                    }
                }
                return p;
            })
        };
    case 'ADD_HOTSPOT':
      return { ...state, hotspots: [action.payload.hotspot, ...state.hotspots] };
    case 'TOGGLE_HOTSPOT_ATTENDANCE':
        return {
            ...state,
            hotspots: state.hotspots.map(h => {
                if (h.id === action.payload.hotspotId) {
                    const attendees = h.attendees || [];
                    const isAttending = attendees.includes(action.payload.username);
                    if (isAttending) {
                         return { ...h, attendees: attendees.filter(u => u !== action.payload.username) };
                    } else {
                        return { ...h, attendees: [...attendees, action.payload.username] };
                    }
                }
                return h;
            })
        };
    case 'ADD_MESSAGE':
        return { ...state, messages: [...state.messages, action.payload.message] };
    case 'MARK_CONVERSATION_AS_READ': {
        const { participantUsername, currentUsername } = action.payload;
        return {
            ...state,
            messages: state.messages.map(msg => {
                if (msg.to === currentUsername && msg.from === participantUsername && !msg.read) {
                    return { ...msg, read: true };
                }
                return msg;
            })
        };
    }
    default:
      return state;
  }
};

// 3. Initial State
const initialState: AuthState = {
  users: [],
  posts: [],
  hotspots: [],
  messages: [],
  currentUser: null,
  isAuthenticated: false,
  isLoading: true,
};

// 4. AuthContext
const AuthContext = createContext<{ state: AuthState; dispatch: React.Dispatch<Action> } | undefined>(undefined);

// 5. AuthProvider
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    try {
      const savedStateJSON = localStorage.getItem(APP_STATE_KEY);
      if (savedStateJSON) {
        const savedState = JSON.parse(savedStateJSON);
        
        const fullSeedUsers = seedUsers;
        const adminUserSeed = fullSeedUsers.find(u => u.role === 'admin');

        let usersWithMedia = savedState.users.map((user: User) => {
            const seedUser = fullSeedUsers.find(su => su.username === user.username);
            return { ...user, profilePictures: seedUser?.profilePictures || [] };
        });

        const adminInState = usersWithMedia.find((u: User) => u.username === adminUserSeed?.username);
        
        // This is the fix for the admin login issue.
        // It ensures the admin user from seed data is always present and has the correct password.
        if (adminUserSeed) {
            if (!adminInState) {
                usersWithMedia.push(adminUserSeed);
            } else {
                usersWithMedia = usersWithMedia.map((u: User) => 
                    u.username === adminUserSeed.username 
                    ? { ...u, ...adminUserSeed, password: adminUserSeed.password } 
                    : u
                );
            }
        }


        const postsWithMedia = savedState.posts.map((post: Post) => {
             const seedPost = seedData.posts.find(sp => sp.id === post.id);
             return { ...post, imageUrls: seedPost?.imageUrls };
        });
        
        if (savedState.currentUser) {
          savedState.isAuthenticated = true;
          const currentUserWithMedia = usersWithMedia.find((u: User) => u.username === savedState.currentUser.username);
          savedState.currentUser = currentUserWithMedia || null;
        }

        dispatch({ type: 'INITIALIZE_STATE', payload: { ...savedState, users: usersWithMedia, posts: postsWithMedia, messages: savedState.messages || seedData.messages } });
      } else {
        dispatch({ type: 'INITIALIZE_STATE', payload: { ...seedData } });
      }
    } catch (error) {
      console.error("Failed to process state from localStorage", error);
      dispatch({ type: 'INITIALIZE_STATE', payload: { ...seedData } });
    }
  }, []);

  useEffect(() => {
    if (!state.isLoading) {
      try {
        const stateToSave = {
          ...state,
          isLoading: undefined,
          // When saving state, strip password from non-admin users for security.
          users: state.users.map((u) => {
            const { password, profilePictures, ...user } = u;
            if (user.role === 'admin') {
                return u; // Keep admin password
            }
            return user;
          }),
          posts: state.posts.map(({ imageUrls, ...post }) => post),
        };
        localStorage.setItem(APP_STATE_KEY, JSON.stringify(stateToSave));
      } catch (error) {
        console.error("Failed to save state to localStorage", error);
      }
    }
  }, [state]);

  return <AuthContext.Provider value={{ state, dispatch }}>{children}</AuthContext.Provider>;
};

// 6. useAuth hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
