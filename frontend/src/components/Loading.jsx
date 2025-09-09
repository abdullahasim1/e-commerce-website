import React, { useEffect, useRef } from 'react';
import { loadingAnimations } from '../utils/animations';

const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const spinnerRef = useRef(null);

  useEffect(() => {
    if (spinnerRef.current) {
      loadingAnimations.animateSpinner(spinnerRef.current);
    }
  }, []);

  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16'
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div 
        ref={spinnerRef}
        className={`${sizeClasses[size]} border-4 border-blue-200 border-t-blue-600 rounded-full`}
      />
      {text && (
        <p className="mt-4 text-gray-600 text-sm">{text}</p>
      )}
    </div>
  );
};

const SkeletonLoader = ({ count = 3, height = 'h-32' }) => {
  const skeletons = Array.from({ length: count }, (_, i) => (
    <div 
      key={i}
      className={`${height} bg-gray-200 rounded-lg animate-pulse skeleton-item`}
    />
  ));

  useEffect(() => {
    const skeletonElements = document.querySelectorAll('.skeleton-item');
    skeletonElements.forEach(element => {
      loadingAnimations.animateSkeleton(element);
    });
  }, []);

  return (
    <div className="space-y-4">
      {skeletons}
    </div>
  );
};

const PageLoader = () => {
  return (
    <div className="fixed inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading MegaMart...</p>
      </div>
    </div>
  );
};

export { LoadingSpinner, SkeletonLoader, PageLoader };
