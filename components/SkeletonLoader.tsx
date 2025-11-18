import React from 'react';

interface SkeletonCardProps {
  count?: number;
}

export const SkeletonCard: React.FC = () => {
  return (
    <div className="w-full flex flex-col bg-gray-800 rounded-xl shadow-lg border border-gray-700 animate-fade-in">
      <div className="p-4 rounded-t-xl bg-gray-700">
        <div className="skeleton h-6 w-3/4 rounded"></div>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex justify-between items-center">
          <div className="skeleton h-4 w-24 rounded"></div>
          <div className="skeleton h-4 w-24 rounded"></div>
        </div>
        <div className="skeleton h-4 w-full rounded"></div>
        <div className="skeleton h-4 w-2/3 rounded"></div>
      </div>
    </div>
  );
};

export const SkeletonCardGrid: React.FC<SkeletonCardProps> = ({ count = 3 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
};

export const SkeletonTask: React.FC = () => {
  return (
    <div className="bg-gray-700/50 p-3 rounded-md flex items-center gap-3 animate-fade-in">
      <div className="skeleton h-5 w-5 rounded"></div>
      <div className="flex-1 space-y-2">
        <div className="skeleton h-4 w-full rounded"></div>
        <div className="skeleton h-3 w-1/3 rounded"></div>
      </div>
    </div>
  );
};

export const SkeletonTaskList: React.FC<SkeletonCardProps> = ({ count = 5 }) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonTask key={i} />
      ))}
    </div>
  );
};
