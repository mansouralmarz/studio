
"use client";

import React, { createContext, useContext, useReducer, useEffect, ReactNode, useMemo } from 'react';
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
  | { type: 'DELETE_HOTSPOT'; payload: { hotspotId: string } }
  | { type: 'TOGGLE_HOTSPOT_ATTENDANCE'; payload: { hotspotId: string, username: string } }
  | { type: 'ADD_MESSAGE'; payload: { message: Message } }
  | { type: 'MARK_CONVERSATION_AS_READ'; payload: { participantUsername: string, currentUsername: string } };

// 2. Initial State from Seed Data
const initialSeedState: AuthState = {
  ...seedData,
  currentUser: null,
  isLoading: true,
};

// 3. Reducer function
const authReducer = (state: AuthState, action: Action): AuthState => {
  switch (action.type) {
    case 'INITIALIZE_STATE':
      return { ...state, ...action.payload, isLoading: false };
    case 'LOGIN_SUCCESS':
      return { ...state, currentUser: action.payload.user, isLoading: false };
    case 'LOGOUT':
      return { ...state, currentUser: null };
    case 'SIGNUP_SUCCESS':
        return { ...state, users: [...state.users, action.payload.user] };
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
        if (state.currentUser?.username === username && state.currentUser?.role !== 'admin') {
            return state;
        }
        return {
            ...state,
            users: state.users.filter(u => u.username !== username),
            posts: state.posts.filter(p => p.author !== username),
            hotspots: state.hotspots.filter(h => h.author !== username),
            messages: state.messages.filter(m => m.from !== username && m.to !== username),
            currentUser: state.currentUser?.username === username ? null : state.currentUser,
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
        return { ...state, posts: state.posts.filter(p => p.id !== action.payload.postId && p.parentId !== action.payload.postId) };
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
    case 'DELETE_HOTSPOT':
        return { ...state, hotspots: state.hotspots.filter(h => h.id !== action.payload.hotspotId) };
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


// 4. AuthContext
const AuthContext = createContext<{ state: AuthState; dispatch: React.Dispatch<Action> } | undefined>(undefined);

// 5. AuthProvider
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(authReducer, initialSeedState);

  // Effect to load state from localStorage on mount
  useEffect(() => {
    let loadedState: Partial<AuthState> = {};
    try {
      const savedStateJSON = localStorage.getItem(APP_STATE_KEY);
      if (savedStateJSON) {
        const savedPartialState = JSON.parse(savedStateJSON);

        // Merge saved users with seed users to ensure all users are present
        const userMap = new Map<string, User>();
        seedUsers.forEach(user => userMap.set(user.username, user));
        if (savedPartialState.users) {
            savedPartialState.users.forEach((user: User) => {
                const existingUser = userMap.get(user.username);
                // Keep password from seed if it exists, otherwise use saved one.
                userMap.set(user.username, { ...existingUser, ...user, password: existingUser?.password || user.password });
            });
        }
        
        const finalUsers = Array.from(userMap.values());
        
        loadedState = {
            users: finalUsers,
            currentUser: finalUsers.find(u => u.username === savedPartialState.currentUser?.username) || null,
            // Only load users and currentUser from storage, rest comes from seed
            posts: seedData.posts,
            hotspots: seedData.hotspots,
            messages: seedData.messages,
        };
      }
    } catch (error) {
      console.error("Failed to load state from localStorage", error);
      // Fallback to seed data if localStorage fails
      loadedState = { ...seedData };
    }
    
    dispatch({ type: 'INITIALIZE_STATE', payload: loadedState });
  }, []);

  // Effect to save state to localStorage on change
  useEffect(() => {
    if (!state.isLoading) {
      try {
        const stateToSave = { 
            // Only persist users and the current user's identity
            users: state.users,
            currentUser: state.currentUser ? { username: state.currentUser.username } : null,
        };
        localStorage.setItem(APP_STATE_KEY, JSON.stringify(stateToSave));
      } catch (error) {
        console.error("Failed to save state to localStorage", error);
      }
    }
  }, [state.users, state.currentUser, state.isLoading]);
  
  const contextValue = useMemo(() => ({ state, dispatch }), [state]);

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

// 6. useAuth hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
