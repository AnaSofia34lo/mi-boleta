import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverable = false,
  glow = false,
  className = "",
  ...props
}) => {
  return (
    <div
      className={`bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 transition-all duration-350 relative overflow-hidden ${
        hoverable
          ? "hover:bg-slate-850/50 hover:border-purple-500/30 hover:shadow-xl hover:shadow-purple-950/10 hover:translate-y-[-2px]"
          : ""
      } ${
        glow
          ? "before:absolute before:top-0 before:left-0 before:w-full before:h-[2px] before:bg-gradient-to-r before:from-indigo-500 before:to-purple-500"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
