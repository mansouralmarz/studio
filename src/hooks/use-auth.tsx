
"use client";

import React, { createContext, useContext, useReducer, useEffect, ReactNode, useCallback, useMemo } from 'react';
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
        const adminUserExists = savedState.users?.some((u: User) => u.username === 'Donotfuckingtrashthis');

        if (!adminUserExists) {
             console.log("Admin user not found, resetting to seed data.");
             localStorage.removeItem(APP_STATE_KEY);
             dispatch({ type: 'INITIALIZE_STATE', payload: { ...seedData } });
             return;
        }
        
        const usersWithMedia = savedState.users.map((user: User) => {
            const seedUser = seedUsers.find(su => su.username === user.username);
            return { ...user, profilePictures: seedUser?.profilePictures || [] };
        });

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
          users: state.users.map(({ password, profilePictures, ...user }) => user),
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
  const { state, dispatch } = context;

  const login = useCallback(async (username: string, password_input: string): Promise<{ success: boolean; message?: string; }> => {
    const userInSeed = seedUsers.find(u => u.username === username);
    if (userInSeed && userInSeed.password === password_input) {
        dispatch({ type: 'LOGIN_SUCCESS', payload: { user: userInSeed } });
        return { success: true };
    }
    const userInState = state.users.find(u => u.username === username && u.password === password_input);
    if (userInState) {
        dispatch({ type: 'LOGIN_SUCCESS', payload: { user: userInState } });
        return { success: true };
    }
    return { success: false, message: 'Invalid username or password.' };
  }, [dispatch, state.users]);

  const signup = useCallback(async (username: string, password_input: string): Promise<{ success: boolean; message?: string }> => {
    if (state.users.find(u => u.username === username)) {
      return { success: false, message: 'Username is already taken.' };
    }
    const newUser: User = { 
        username, 
        password: password_input, 
        bio: '', 
        description: '', 
        profilePictures: [], 
        role: 'user', 
    };
    dispatch({ type: 'SIGNUP_SUCCESS', payload: { user: newUser } });
    return { success: true };
  }, [dispatch, state.users]);

  const logout = useCallback(() => dispatch({ type: 'LOGOUT' }), [dispatch]);
  
  const updateUser = useCallback((updatedUser: User) => dispatch({ type: 'UPDATE_USER', payload: { updatedUser } }), [dispatch]);
  
  const deleteUser = useCallback((username: string) => dispatch({ type: 'DELETE_USER', payload: { username } }), [dispatch]);
  
  const getUser = useCallback((username: string) => state.users.find(u => u.username === username) || null, [state.users]);

  const addPost = useCallback(({ text, imageUrls, parentId }: { text?: string; imageUrls?: string[], parentId?: string | null; }) => {
    if (!state.currentUser) return;
    const newPost: Post = {
      id: Date.now().toString(),
      author: state.currentUser.username,
      text, imageUrls,
      createdAt: new Date().toISOString(),
      parentId: parentId || null, likes: []
    };
    dispatch({ type: 'ADD_POST', payload: { post: newPost } });
  }, [dispatch, state.currentUser]);
  
  const updatePost = useCallback((updatedPost: Post) => dispatch({ type: 'UPDATE_POST', payload: { updatedPost } }), [dispatch]);

  const deletePost = useCallback((postId: string) => dispatch({ type: 'DELETE_POST', payload: { postId } }), [dispatch]);

  const likePost = useCallback((postId: string) => {
    if (!state.currentUser) return;
    dispatch({ type: 'LIKE_POST', payload: { postId, username: state.currentUser.username } });
  }, [dispatch, state.currentUser]);

  const getPosts = useCallback(() => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    return state.posts.filter(p => !p.parentId && new Date(p.createdAt) > threeDaysAgo)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.posts]);

  const getReplies = useCallback((postId: string) => {
    return state.posts.filter(p => p.parentId === postId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [state.posts]);

  const addHotspot = useCallback(({ location, description }: { location: string; description: string; }) => {
    if (!state.currentUser) return;
    const newHotspot: Hotspot = {
      id: Date.now().toString(),
      author: state.currentUser.username,
      location, description,
      createdAt: new Date().toISOString(),
      attendees: [],
    };
    dispatch({ type: 'ADD_HOTSPOT', payload: { hotspot: newHotspot } });
  }, [dispatch, state.currentUser]);
  
  const getHotspots = useCallback(() => {
    return [...state.hotspots].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.hotspots]);

  const toggleHotspotAttendance = useCallback((hotspotId: string) => {
    if (!state.currentUser) return;
    dispatch({ type: 'TOGGLE_HOTSPOT_ATTENDANCE', payload: { hotspotId, username: state.currentUser.username } });
  }, [dispatch, state.currentUser]);

  const canModerate = useCallback((authorUsername: string) => {
    if (!state.currentUser) return false;
    if (state.currentUser.role === 'admin') return true;
    return state.currentUser.username === authorUsername;
  }, [state.currentUser]);

  const addMessage = useCallback((to: string, text: string) => {
    if (!state.currentUser) return;
    const newMessage: Message = {
        id: Date.now().toString(),
        from: state.currentUser.username,
        to, text,
        createdAt: new Date().toISOString(),
        read: false,
    };
    dispatch({ type: 'ADD_MESSAGE', payload: { message: newMessage } });
  }, [dispatch, state.currentUser]);

  const getMessages = useCallback((participantUsername: string) => {
    if (!state.currentUser) return [];
    return state.messages.filter(
        msg => (msg.from === state.currentUser!.username && msg.to === participantUsername) ||
               (msg.from === participantUsername && msg.to === state.currentUser!.username)
    ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [state.currentUser, state.messages]);

  const markConversationAsRead = useCallback((participantUsername: string) => {
      if (!state.currentUser) return;
      dispatch({ type: 'MARK_CONVERSATION_AS_READ', payload: { participantUsername, currentUsername: state.currentUser.username } });
  }, [dispatch, state.currentUser]);
    
  const getUnreadMessageCount = useCallback(() => {
    if (!state.currentUser) return 0;
    const unread = state.messages.filter(msg => msg.to === state.currentUser!.username && !msg.read);
    const uniqueSenders = new Set(unread.map(msg => msg.from));
    return uniqueSenders.size;
  }, [state.currentUser, state.messages]);

  const conversationList = useMemo((): Conversation[] => {
    if (!state.currentUser) return [];
    const conversations: { [key: string]: Conversation } = {};

    state.messages.forEach(msg => {
        const participantUsername = msg.from === state.currentUser!.username ? msg.to : msg.from;
        const participant = state.users.find(u => u.username === participantUsername);

        if (participant) {
             const existingConvo = conversations[participantUsername];
            if (!existingConvo || new Date(msg.createdAt) > new Date(existingConvo.lastMessage.createdAt)) {
                conversations[participantUsername] = {
                    participant,
                    lastMessage: msg
                };
            }
        }
    });

    return Object.values(conversations).sort((a, b) => new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime());
  }, [state.currentUser, state.messages, state.users]);

  return useMemo(() => ({
    user: state.currentUser,
    users: state.users,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    login,
    signup,
    logout,
    updateUser,
    deleteUser,
    getUser,
    addPost,
    updatePost,
    deletePost,
    likePost,
    getPosts,
    getReplies,
    addHotspot,
    getHotspots,
    toggleHotspotAttendance,
    canModerate,
    addMessage,
    getMessages,
    markConversationAsRead,
    getUnreadMessageCount,
    conversationList,
  }), [
    state.currentUser, state.users, state.isAuthenticated, state.isLoading,
    login, signup, logout, updateUser, deleteUser, getUser,
    addPost, updatePost, deletePost, likePost, getPosts, getReplies,
    addHotspot, getHotspots, toggleHotspotAttendance, canModerate,
    addMessage, getMessages, markConversationAsRead, getUnreadMessageCount,
    conversationList
  ]);
};
