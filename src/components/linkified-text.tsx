
"use client";

import React from 'react';
import Link from 'next/link';

interface LinkifiedTextProps {
  text?: string;
  className?: string;
}

// Regex to find URLs in a string
const urlRegex = /(\b(https?|ftp|file):\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])/ig;

export function LinkifiedText({ text, className }: LinkifiedTextProps) {
  if (!text) return null;

  const parts = text.split(urlRegex);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part && part.match(urlRegex)) {
          // This part is a URL, so wrap it in a Link component
          return (
            <Link 
              key={index} 
              href={part} 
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
