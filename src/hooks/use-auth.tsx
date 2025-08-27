
"use client";

import React, { createContext, useContext, useReducer, useEffect, ReactNode, useCallback, useMemo } from 'react';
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
  | { type: 'MARK_CONVERSATION_AS_READ'; payload: { otherUsername: string } }
  | { type: 'DELETE_CONVERSATION'; payload: { currentUsername: string; otherUsername: string } };

// 2. Reducer function
const authReducer = (state: AuthState, action: Action): AuthState => {
  switch (action.type) {
    case 'INITIALIZE_STATE':
      return { ...state, ...action.payload, isLoading: false };
    case 'LOGIN_SUCCESS':
        const userInState = state.users.find(u => u.username === action.payload.user.username);
        if (userInState) {
            // If user exists, update it, otherwise add it.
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
        // Prevent admin from deleting themselves
        if (state.currentUser?.username === username && state.currentUser?.role === 'admin') {
            return state;
        }
        return {
            ...state,
            users: state.users.filter(u => u.username !== username),
            posts: state.posts.filter(p => p.author !== username),
            hotspots: state.hotspots.filter(h => h.author !== username),
            messages: state.messages.filter(m => m.sender !== username && m.receiver !== username),
            // If the deleted user is the current user, log them out.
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
    case 'MARK_CONVERSATION_AS_READ':
        const currentUsername = state.currentUser?.username;
        if (!currentUsername) return state;
        return {
            ...state,
            messages: state.messages.map(msg => 
                (msg.receiver === currentUsername && msg.sender === action.payload.otherUsername && !msg.read)
                ? { ...msg, read: true }
                : msg
            )
        };
    case 'DELETE_CONVERSATION':
        const { currentUsername: deleteUser, otherUsername } = action.payload;
        return {
            ...state,
            messages: state.messages.filter(msg => 
                !((msg.sender === deleteUser && msg.receiver === otherUsername) || 
                  (msg.sender === otherUsername && msg.receiver === deleteUser))
            )
        };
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
             dispatch({ type: 'INITIALIZE_STATE', payload: seedData });
             return;
        }
        
        // Restore media from seed data since it's not persisted
        const usersWithMedia = savedState.users.map((user: User) => {
            const seedUser = seedUsers.find(su => su.username === user.username);
            return {
                ...user,
                profilePictures: seedUser?.profilePictures || [],
            };
        });

        const postsWithMedia = savedState.posts.map((post: Post) => {
             const seedPost = seedData.posts.find(sp => sp.id === post.id);
             return {
                ...post,
                imageUrls: seedPost?.imageUrls,
             };
        });
        
        const messagesWithMedia = savedState.messages.map((message: Message) => {
            const seedMessage = seedData.messages.find(sm => sm.id === message.id);
            return {
                ...message,
                imageUrl: seedMessage?.imageUrl,
            }
        });

        if (savedState.currentUser) {
          savedState.isAuthenticated = true;
          // Ensure current user in state has their media restored
          const currentUserWithMedia = usersWithMedia.find((u: User) => u.username === savedState.currentUser.username);
          savedState.currentUser = currentUserWithMedia || null;
        }

        dispatch({ type: 'INITIALIZE_STATE', payload: { ...savedState, users: usersWithMedia, posts: postsWithMedia, messages: messagesWithMedia } });
      } else {
        dispatch({ type: 'INITIALIZE_STATE', payload: seedData });
      }
    } catch (error) {
      console.error("Failed to process state from localStorage", error);
      dispatch({ type: 'INITIALIZE_STATE', payload: seedData });
    }
  }, []);

  useEffect(() => {
    if (!state.isLoading) {
      try {
        // Sanitize state before saving to localStorage to avoid quota errors
        const stateToSave = {
          ...state,
          isLoading: undefined, // Don't persist loading state
          users: state.users.map(({ password, profilePictures, ...user }) => user), // Omit password and pictures
          posts: state.posts.map(({ imageUrls, ...post }) => post), // Omit media URLs
          messages: state.messages.map(({ imageUrl, ...message }) => message), // Omit media URLs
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
    if (userInSeed) {
        if (userInSeed.password === password_input) {
            dispatch({ type: 'LOGIN_SUCCESS', payload: { user: userInSeed } });
            return { success: true };
        }
    }
    const userInState = state.users.find(u => u.username === username && u.password === password_input);
    if (userInState) {
        dispatch({ type: 'LOGIN_SUCCESS', payload: { user: userInState } });
        return { success: true };
    }
    return { success: false, message: 'Invalid username or password.' };
  }, [state.users, dispatch]);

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
  }, [state.users, dispatch]);

  const logout = useCallback(() => {
    dispatch({ type: 'LOGOUT' });
  }, [dispatch]);

  const updateUser = useCallback((updatedUser: User) => {
    dispatch({ type: 'UPDATE_USER', payload: { updatedUser } });
  }, [dispatch]);
  
  const deleteUser = useCallback((username: string) => {
    dispatch({ type: 'DELETE_USER', payload: { username } });
  }, [dispatch]);
  
  const getUser = useCallback((username: string): User | null => {
    return state.users.find(u => u.username === username) || null;
  }, [state.users]);
  
  const addPost = useCallback(({ text, imageUrls, parentId }: { text?: string; imageUrls?: string[], parentId?: string | null; }) => {
    if (!state.currentUser) return;
    const newPost: Post = {
      id: Date.now().toString(),
      author: state.currentUser.username,
      text,
      imageUrls,
      createdAt: new Date().toISOString(),
      parentId: parentId || null,
      likes: []
    };
    dispatch({ type: 'ADD_POST', payload: { post: newPost } });
  }, [state.currentUser, dispatch]);
  
  const updatePost = useCallback((updatedPost: Post) => {
    dispatch({ type: 'UPDATE_POST', payload: { updatedPost } });
  }, [dispatch]);

  const deletePost = useCallback((postId: string) => {
    dispatch({ type: 'DELETE_POST', payload: { postId } });
  }, [dispatch]);

  const likePost = useCallback((postId: string) => {
    if (!state.currentUser) return;
    dispatch({ type: 'LIKE_POST', payload: { postId, username: state.currentUser.username } });
  }, [state.currentUser, dispatch]);

  const getPosts = useCallback((): Post[] => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    const recentPosts = state.posts.filter(p => new Date(p.createdAt) > threeDaysAgo);
    return recentPosts.filter(p => !p.parentId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.posts]);

  const getReplies = useCallback((postId: string): Post[] => {
    return state.posts.filter(p => p.parentId === postId).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [state.posts]);

  const addHotspot = useCallback(({ location, description }: { location: string; description: string; }) => {
    if (!state.currentUser) return;
    const newHotspot: Hotspot = {
      id: Date.now().toString(),
      author: state.currentUser.username,
      location,
      description,
      createdAt: new Date().toISOString(),
      attendees: [],
    };
    dispatch({ type: 'ADD_HOTSPOT', payload: { hotspot: newHotspot } });
  }, [state.currentUser, dispatch]);
  
  const getHotspots = useCallback((): Hotspot[] => {
    return [...state.hotspots].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.hotspots]);

  const toggleHotspotAttendance = useCallback((hotspotId: string) => {
    if (!state.currentUser) return;
    dispatch({ type: 'TOGGLE_HOTSPOT_ATTENDANCE', payload: { hotspotId, username: state.currentUser.username } });
  }, [state.currentUser, dispatch]);
  
  const addMessage = useCallback((receiver: string, content: { text?: string; imageUrl?: string }) => {
     if (!state.currentUser) return;
    const newMessage: Message = {
        id: Date.now().toString(),
        sender: state.currentUser.username,
        receiver,
        text: content.text,
        imageUrl: content.imageUrl,
        createdAt: new Date().toISOString(),
        read: false,
    };
    dispatch({ type: 'ADD_MESSAGE', payload: { message: newMessage } });
  }, [state.currentUser, dispatch]);

  const getMessages = useCallback((otherUsername: string): Message[] => {
    if (!state.currentUser) return [];
    return state.messages.filter(msg =>
      (msg.sender === state.currentUser!.username && msg.receiver === otherUsername) ||
      (msg.sender === otherUsername && msg.receiver === state.currentUser!.username)
    ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [state.messages, state.currentUser]);
  
  const deleteConversation = useCallback((otherUsername: string) => {
    if (!state.currentUser) return;
    dispatch({ type: 'DELETE_CONVERSATION', payload: { currentUsername: state.currentUser.username, otherUsername } });
  }, [state.currentUser, dispatch]);

  const markConversationAsRead = useCallback((otherUsername: string) => {
    if (!state.currentUser) return;
    dispatch({ type: 'MARK_CONVERSATION_AS_READ', payload: { otherUsername } });
  }, [state.currentUser, dispatch]);

  const getUnreadMessageCount = useCallback((): number => {
    if (!state.currentUser) return 0;
    return state.messages.filter(msg => 
        msg.receiver === state.currentUser!.username && !msg.read
    ).length;
  }, [state.currentUser, state.messages]);

  const canModerate = useCallback((authorUsername: string): boolean => {
    if (!state.currentUser) return false;
    if (state.currentUser.role === 'admin') return true;
    return state.currentUser.username === authorUsername;
  }, [state.currentUser]);

  const conversationList = useMemo(() => {
    if (!state.currentUser) return [];
    const conversations: { [key: string]: Message } = {};
    state.messages.forEach(msg => {
      const otherUser = msg.sender === state.currentUser!.username ? msg.receiver : msg.sender;
      if (!conversations[otherUser] || new Date(msg.createdAt) > new Date(conversations[otherUser].createdAt)) {
        conversations[otherUser] = msg;
      }
    });

    return Object.values(conversations)
      .map(msg => {
        const otherUser = state.users.find(u => u.username === (msg.sender === state.currentUser!.username ? msg.receiver : msg.sender));
        return { user: otherUser, lastMessage: msg };
      })
      .filter((item): item is { user: User, lastMessage: Message } => !!item?.user)
      .sort((a, b) => new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime());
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
    addMessage,
    getMessages,
    conversationList,
    deleteConversation,
    canModerate,
    markConversationAsRead,
    getUnreadMessageCount,
  }), [
      state.currentUser, 
      state.users, 
      state.isAuthenticated, 
      state.isLoading,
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
      addMessage,
      getMessages,
      conversationList,
      deleteConversation,
      canModerate,
      markConversationAsRead,
      getUnreadMessageCount,
    ]);
};

    