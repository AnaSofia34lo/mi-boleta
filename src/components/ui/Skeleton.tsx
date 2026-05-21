import React from "react";

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = "" }) => {
  return (
    <div className={`animate-pulse bg-slate-800/80 rounded-xl ${className}`} />
  );
};

export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col gap-3">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-16" />
      <Skeleton className="h-3 w-32" />
    </div>
  );
};

export const TableRowSkeleton: React.FC = () => {
  return (
    <div className="flex items-center gap-4 py-4 px-6 border-b border-slate-800/60">
      <Skeleton className="h-5 w-1/4" />
      <Skeleton className="h-5 w-1/6" />
      <Skeleton className="h-5 w-1/6" />
      <Skeleton className="h-5 w-1/12" />
      <Skeleton className="h-5 w-1/12" />
      <Skeleton className="h-5 w-1/6" />
    </div>
  );
};

export const ChartSkeleton: React.FC = () => {
  return (
    <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col gap-4">
      <Skeleton className="h-5 w-1/3" />
      <div className="flex items-end gap-3 h-48 pt-4">
        <Skeleton className="h-[30%] w-full" />
        <Skeleton className="h-[75%] w-full" />
        <Skeleton className="h-[45%] w-full" />
        <Skeleton className="h-[90%] w-full" />
        <Skeleton className="h-[60%] w-full" />
      </div>
    </div>
  );
};
