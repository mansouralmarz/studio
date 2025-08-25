
"use client";

import React from 'react';
import Link from 'next/link';

interface LinkifiedTextProps {
  text?: string;
  className?: string;
}

// Regex to match URLs (http, https, www) and plain domains (e.g., example.com)
const urlRegex = /((?:https?:\/\/|www\.)[a-zA-Z0-9-@:%._\+~#=]{2,256}\.[a-z]{2,6}\b(?:[-a-zA-Z0-9-@:%_\+.~#?&//=]*))|(\b[a-zA-Z0-9-]+\.[a-z]{2,6}\b(?:[-a-zA-Z0-9-@:%_\+.~#?&//=]*))/gi;


export function LinkifiedText({ text, className }: LinkifiedTextProps) {
  if (!text) return null;

  const parts: (string | JSX.Element)[] = [];
  let lastIndex = 0;
  
  // Use String.prototype.replace to iterate over matches
  text.replace(urlRegex, (match, ...args) => {
    // Offset is the second to last argument in the callback
    const offset = args[args.length - 2]; 

    // Push the text before the link
    if (offset > lastIndex) {
      parts.push(text.substring(lastIndex, offset));
    }
    
    // Create the link
    let href = match;
    if (!/^(https?:\/\/)/i.test(href)) {
      href = `https://${href}`;
    }
    
    parts.push(
      <Link
        key={`link-${offset}`}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline hover:text-primary/80 transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {match}
      </Link>
    );
    
    lastIndex = offset + match.length;
    
    // This return is just for the replace function, we don't use its result
    return match; 
  });

  // Push the remaining text after the last link
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return (
    <span className={className}>
      {parts.map((part, index) => (
        <React.Fragment key={index}>{part}</React.Fragment>
      ))}
    </span>
  );
}
