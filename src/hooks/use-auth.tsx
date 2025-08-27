
"use client";

import React, { createContext, useContext, useReducer, useEffect, ReactNode, useMemo, useCallback } from 'react';
import type { User, Post, Hotspot, Message, Conversation } from '@/lib/types';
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

// 2. Reducer function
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
        return { ...state, hotspots: state.posts.filter(p => p.id !== action.payload.hotspotId) };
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
      let loadedState: Partial<AuthState>;

      if (savedStateJSON) {
        const savedState = JSON.parse(savedStateJSON);
        // Ensure users array exists
        savedState.users = savedState.users || [];
        
        // Merge seed users with saved users, giving precedence to saved users
        // but ensuring the admin user from seed is always present and correct.
        const userMap = new Map<string, User>();
        
        // First, add all seed users to the map.
        seedUsers.forEach(user => userMap.set(user.username, user));
        
        // Then, overwrite with any saved users. This preserves user-created accounts
        // and any updates to seed users, but if a seed user was deleted, they'll reappear.
        // We always ensure the admin account has the correct seeded data.
        savedState.users.forEach((user: User) => {
            const isAdmin = seedUsers.some(seedUser => seedUser.username === user.username && seedUser.role === 'admin');
            if (!isAdmin) { // Don't overwrite the admin from local storage
                 userMap.set(user.username, user);
            }
        });
        
        const adminUser = seedUsers.find(u => u.role === 'admin')!;
        userMap.set(adminUser.username, adminUser); // Always ensure admin is correct from seed

        savedState.users = Array.from(userMap.values());

        // Make sure current user in state is the full, correct user object.
        if (savedState.currentUser) {
          savedState.currentUser = savedState.users.find((u: User) => u.username === savedState.currentUser.username) || null;
        }

        loadedState = savedState;
      } else {
        loadedState = seedData;
      }
      
      dispatch({ type: 'INITIALIZE_STATE', payload: loadedState });

    } catch (error) {
      console.error("Failed to process state from localStorage", error);
      dispatch({ type: 'INITIALIZE_STATE', payload: seedData });
    }
  }, []);

  useEffect(() => {
    if (!state.isLoading) {
      try {
        const stateToSave = { ...state, isLoading: undefined };
        localStorage.setItem(APP_STATE_KEY, JSON.stringify(stateToSave));
      } catch (error) {
        console.error("Failed to save state to localStorage", error);
      }
    }
  }, [state]);
  
  const contextValue = useMemo(() => ({ state, dispatch }), [state, dispatch]);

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
