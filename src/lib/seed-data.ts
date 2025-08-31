
import type { User, Post, Hotspot, Message } from '@/lib/types';

export const seedUsers: User[] = [
  {
    username: "Donotfuckingtrashthis",
    name: "Admin",
    password: "DiD$Ijust/FuckingDo.This?!",
    bio: "Administrator",
    description: "This is the primary administrator account.",
    profilePictures: [],
    role: "admin",
  }
];

const now = new Date();

export const seedPosts: Post[] = [];

export const seedHotspots: Hotspot[] = [];

export const seedMessages: Message[] = [];


export const seedData = {
  users: seedUsers,
  posts: seedPosts,
  hotspots: seedHotspots,
  messages: seedMessages,
};
