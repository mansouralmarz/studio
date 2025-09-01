
import type { User, Post, Hotspot, Message } from '@/lib/types';

export const seedUsers: User[] = [
  {
    username: "Donotfuckingtrashthis",
    name: "Admin",
    password: "DiD$Ijust/FuckingDo.This?!",
    bio: "Administrator",
    description: "This is the primary administrator account.",
    profilePictures: ["https://placehold.co/128x128?text=A"],
    role: "admin",
  },
  {
    username: "alex",
    name: "Alex Carter",
    password: "password123",
    bio: "Product designer. Coffee and pixels.",
    description: "Designing delightful experiences.",
    profilePictures: ["https://placehold.co/128x128?text=AC"],
    role: "user",
  },
  {
    username: "sara",
    name: "Sara Lee",
    password: "password123",
    bio: "Full‑stack engineer. Types and vibes.",
    description: "Building with React & Next.js.",
    profilePictures: ["https://placehold.co/128x128?text=SL"],
    role: "user",
  },
  {
    username: "liam",
    name: "Liam Chen",
    password: "password123",
    bio: "Photographer & traveler.",
    description: "Capturing moments worldwide.",
    profilePictures: ["https://placehold.co/128x128?text=LC"],
    role: "user",
  }
];

const now = new Date();

export const seedPosts: Post[] = [
  {
    id: "p1",
    author: "alex",
    text: "Hello world! Excited to try out this new social app 🚀",
    imageUrls: [],
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 2).toISOString(),
    parentId: null,
    likes: ["sara"],
    isAnonymous: false,
  },
  {
    id: "p2",
    author: "sara",
    text: "Working on a fun Next.js project today.",
    imageUrls: ["https://placehold.co/800x450?text=Next.js+Project"],
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 4).toISOString(),
    parentId: null,
    likes: ["alex", "liam"],
    isAnonymous: false,
  },
  {
    id: "p3",
    author: "liam",
    text: "Sunset shots from yesterday",
    imageUrls: [
      "https://placehold.co/800x450?text=Sunset+1",
      "https://placehold.co/800x450?text=Sunset+2",
    ],
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 7).toISOString(),
    parentId: null,
    likes: ["alex"],
    isAnonymous: false,
  },
  {
    id: "p2r1",
    author: "alex",
    text: "Can’t wait to see it!",
    imageUrls: [],
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 3).toISOString(),
    parentId: "p2",
    likes: [],
    isAnonymous: false,
  },
  {
    id: "p1r1",
    author: "sara",
    text: "Welcome!",
    imageUrls: [],
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 1.5).toISOString(),
    parentId: "p1",
    likes: [],
    isAnonymous: false,
  },
];

export const seedHotspots: Hotspot[] = [
  {
    id: "h1",
    author: "alex",
    location: "Downtown Cafe",
    description: "Coffee meetup this afternoon ☕",
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 6).toISOString(),
    attendees: ["sara", "liam"],
  },
];

export const seedMessages: Message[] = [
  {
    id: "m1",
    from: "alex",
    to: "sara",
    text: "Hey! Want to pair later?",
    createdAt: new Date(now.getTime() - 1000 * 60 * 45).toISOString(),
    read: false,
  },
  {
    id: "m2",
    from: "sara",
    to: "alex",
    text: "Sure! I’m free after 5.",
    createdAt: new Date(now.getTime() - 1000 * 60 * 40).toISOString(),
    read: false,
  },
  {
    id: "m3",
    from: "liam",
    to: "alex",
    text: "Loved your last post!",
    createdAt: new Date(now.getTime() - 1000 * 60 * 25).toISOString(),
    read: false,
  },
];


export const seedData = {
  users: seedUsers,
  posts: seedPosts,
  hotspots: seedHotspots,
  messages: seedMessages,
};
