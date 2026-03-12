"use client";

import { useState } from "react";

interface CheckCircleProps {
  color: string;
  isCompleted: boolean;
  onToggle: () => void;
}

export function CheckCircle({ color, isCompleted, onToggle }: CheckCircleProps) {
  const [animating, setAnimating] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (animating) return;
    setAnimating(true);
    onToggle();
    setTimeout(() => setAnimating(false), 800);
  };

  return (
    <button
      onClick={handleClick}
      className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300"
      style={{
        borderColor: color,
        backgroundColor: isCompleted ? color : "transparent",
      }}
    >
      {isCompleted && (
        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )}
    </button>
  );
}
