
"use client";

import React from 'react';
import Link from 'next/link';

interface LinkifiedTextProps {
  text?: string;
  className?: string;
}

// Updated regex to find URLs (with or without protocol) in a string
const urlRegex = /((https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*))/gi;

export function LinkifiedText({ text, className }: LinkifiedTextProps) {
  if (!text) return null;

  const parts = text.split(urlRegex);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part && part.match(urlRegex)) {
          // This part is a URL
          let href = part;
          // Prepend "https://" if no protocol is present
          if (!href.startsWith('http://') && !href.startsWith('https://')) {
            href = `https://${href}`;
          }
          
          return (
            <Link 
              key={index} 
              href={href} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-primary underline hover:text-primary/80 transition-colors"
              onClick={(e) => e.stopPropagation()} // Prevent card click-through
            >
              {part}
            </Link>
          );
        }
        // This part is regular text
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </span>
  );
}
