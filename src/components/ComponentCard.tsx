import { Calendar, User, Sparkles } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion } from 'motion/react';
import { useState } from 'react';

interface ComponentCardProps {
  component: {
    id: string;
    title: string;
    description: string;
    category: string;
    tags: string[];
    previewImageURL: string;
    createdAt: string;
  };
  author?: {
    name: string;
  };
  onClick: () => void;
}

export function ComponentCard({ component, author, onClick }: ComponentCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      onClick={onClick}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl border-2 border-gray-200 overflow-hidden cursor-pointer group relative"
      style={{
        boxShadow: isHovered 
          ? '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
          : '0 1px 3px 0 rgb(0 0 0 / 0.1)'
      }}
    >
      {/* Shine effect on hover */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 pointer-events-none z-10"
        animate={isHovered ? {
          x: ['-100%', '100%'],
        } : {}}
        transition={{
          duration: 0.6,
          ease: "easeInOut"
        }}
      />

      {/* Preview Image */}
      <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden relative">
        {component.previewImageURL ? (
          <motion.div
            animate={isHovered ? { scale: 1.05 } : { scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <ImageWithFallback
              src={component.previewImageURL}
              alt={component.title}
              className="w-full h-full object-cover"
            />
          </motion.div>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Sparkles className="w-12 h-12 text-gray-300" />
          </div>
        )}
        
        {/* Category badge with animation */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute top-3 left-3"
        >
          <span className="inline-block px-3 py-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full text-sm shadow-lg backdrop-blur-sm">
            {component.category}
          </span>
        </motion.div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Title */}
        <motion.h3
          className="mb-2 text-gray-900 line-clamp-1"
          animate={isHovered ? { color: '#2563eb' } : { color: '#111827' }}
        >
          {component.title}
        </motion.h3>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {component.description}
        </p>

        {/* Tags */}
        {component.tags && component.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {component.tags.slice(0, 3).map((tag, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.1 }}
                className="px-3 py-1 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 rounded-lg text-xs"
              >
                #{tag}
              </motion.span>
            ))}
            {component.tags.length > 3 && (
              <span className="px-3 py-1 text-gray-500 text-xs flex items-center">
                +{component.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-100">
          {author && (
            <motion.div
              className="flex items-center gap-1"
              whileHover={{ scale: 1.05 }}
            >
              <User className="w-3 h-3" />
              <span>{author.name}</span>
            </motion.div>
          )}
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>{new Date(component.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
