
import type { User, Post, Hotspot, Message } from '@/lib/types';

export const seedUsers: User[] = [
  {
    username: "Donotfuckingtrashthis",
    password: "DiD$Ijust/FuckingDo.This?!",
    bio: "Administrator",
    description: "This is the primary administrator account.",
    profilePictures: [],
    role: "admin",
    status: 'active'
  },
  {
    username: "aurora",
    password: "password123",
    bio: "Chasing the digital light.",
    description: "Digital artist and photographer exploring the intersection of technology and nature. My work aims to capture the fleeting moments of beauty in everyday life. Always looking for inspiration in unexpected places. Let's connect and create something beautiful together.",
    profilePictures: [
      "https://placehold.co/600x400.png",
      "https://placehold.co/600x600.png",
      "https://placehold.co/400x600.png"
    ],
    role: 'user',
    status: 'active'
  },
  {
    username: "neo",
    password: "password123",
    bio: "Architect of virtual worlds.",
    description: "Software developer by day, dreamer by night. I'm passionate about building immersive experiences and pushing the boundaries of what's possible with code. Currently fascinated by decentralized systems and the future of the web.",
    profilePictures: [
      "https://placehold.co/600x400.png"
    ],
    role: 'user',
    status: 'active'
  },
  {
    username: "luna",
    password: "password123",
    bio: "Curator of sounds and stories.",
    description: "Musician, writer, and avid vinyl collector. I believe every song has a story and every story has a rhythm. You can usually find me in a quiet corner with a book or in a loud room with a guitar.",
    profilePictures: [
      "https://placehold.co/600x400.png",
      "https://placehold.co/600x600.png"
    ],
    role: 'user',
    status: 'active'
  },
  {
    username: "rex",
    password: "password123",
    bio: "Life is an adventure.",
    description: "Professional thrill-seeker and photographer. I travel the world to capture its raw beauty, from towering mountains to bustling cityscapes. My goal is to inspire others to step out of their comfort zone and explore. Not all who wander are lost.",
    profilePictures: [
      "https://placehold.co/600x400.png",
      "https://placehold.co/400x600.png",
    ],
    role: 'user',
    status: 'active'
  }
];

const now = new Date();

export const seedPosts: Post[] = [
  {
    id: 'p1',
    author: 'aurora',
    text: 'Just finished a new piece. The colors feel alive tonight.',
    imageUrl: 'https://placehold.co/800x450.png',
    createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    parentId: null,
    likes: ['neo', 'luna']
  },
  {
    id: 'p2',
    author: 'neo',
    text: 'Deep dive into procedural generation algorithms. The patterns emerging are mesmerizing. #code #genart',
    createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString(),
    parentId: null,
    likes: ['aurora']
  },
  {
    id: 'p3',
    author: 'luna',
    text: 'New track coming soon! It’s a mix of lo-fi beats and ambient soundscapes. Can’t wait to share it.',
    createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    parentId: null,
    likes: []
  },
   {
    id: 'p4',
    author: 'rex',
    text: 'View from the summit. Worth every step.',
    imageUrl: 'https://placehold.co/800x600.png',
    createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    parentId: null,
    likes: ['aurora', 'luna', 'neo']
  }
];

export const seedHotspots: Hotspot[] = [
  {
    id: 'h1',
    author: 'luna',
    location: 'The Velvet Note Jazz Club',
    description: 'Catching a late show tonight around 10 PM. Anyone else a fan of experimental jazz?',
    createdAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'h2',
    author: 'aurora',
    location: 'Midnight Diner',
    description: 'Grabbing some coffee and sketching for a bit. Probably be here until 2 AM.',
    createdAt: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString()
  }
];

export const seedMessages: Message[] = [
  {
    id: 'm1',
    sender: 'neo',
    receiver: 'aurora',
    text: 'Hey, saw your latest post. The lighting is incredible!',
    createdAt: new Date(now.getTime() - 26 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'm2',
    sender: 'aurora',
    receiver: 'neo',
    text: 'Thanks, Neo! I was playing with some new techniques. Your generative art is mind-blowing, by the way.',
    createdAt: new Date(now.getTime() - 25 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'm3',
    sender: 'neo',
    receiver: 'aurora',
    text: 'We should collaborate sometime. I think our styles would mesh well.',
    createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString()
  },
    {
    id: 'm4',
    sender: 'luna',
    receiver: 'rex',
    text: 'Your summit photo is insane! Where was that taken?',
    createdAt: new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'm5',
    sender: 'rex',
    receiver: 'luna',
    text: 'Thanks! That was in the Swiss Alps. The trek was brutal but the view was something else.',
    createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString()
  },
];

export const seedData = {
  users: seedUsers,
  posts: seedPosts,
  hotspots: seedHotspots,
  messages: seedMessages,
};
