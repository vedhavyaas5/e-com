'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  text?: string
  fullScreen?: boolean
  variant?: 'spinner' | 'dots' | 'pulse'
}

const Loading: React.FC<LoadingProps> = ({
  size = 'md',
  text,
  fullScreen = false,
  variant = 'spinner'
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16'
  }

  const containerClasses = fullScreen
    ? 'fixed inset-0 flex items-center justify-center bg-white dark:bg-gray-900 z-50'
    : 'flex items-center justify-center p-4'

  if (variant === 'spinner') {
    return (
      <div className={containerClasses}>
        <div className="flex flex-col items-center gap-3">
          <Loader2 className={`${sizeClasses[size]} text-primary animate-spin`} />
          {text && (
            <p className="text-sm text-gray-600 dark:text-gray-400 animate-pulse">
              {text}
            </p>
          )}
        </div>
      </div>
    )
  }

  if (variant === 'dots') {
    return (
      <div className={containerClasses}>
        <div className="flex flex-col items-center gap-3">
          <div className="flex gap-2">
            {[0, 1, 2].map((index) => (
              <motion.div
                key={index}
                className={`rounded-full bg-primary ${
                  size === 'sm' ? 'h-2 w-2' :
                  size === 'md' ? 'h-3 w-3' :
                  size === 'lg' ? 'h-4 w-4' : 'h-5 w-5'
                }`}
                animate={{
                  y: [0, -10, 0],
                  opacity: [0.3, 1, 0.3]
                }}
                transition={{
                  duration: 0.6,
                  repeat: Infinity,
                  delay: index * 0.15
                }}
              />
            ))}
          </div>
          {text && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {text}
            </p>
          )}
        </div>
      </div>
    )
  }

  if (variant === 'pulse') {
    return (
      <div className={containerClasses}>
        <div className="flex flex-col items-center gap-3">
          <motion.div
            className={`${sizeClasses[size]} rounded-full bg-primary`}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          {text && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {text}
            </p>
          )}
        </div>
      </div>
    )
  }

  return null
}

export default Loading
