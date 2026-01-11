import React from 'react'

const LoadingSpinner = ({ size = 'medium', text = 'Loading...' }) => {
  const sizes = {
    small: 'w-6 h-6',
    medium: 'w-10 h-10',
    large: 'w-16 h-16'
  }

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative">
        <div className={`${sizes[size]} border-4 border-gray-800 rounded-full`}></div>
        <div className={`${sizes[size]} border-4 border-primary border-t-transparent rounded-full absolute top-0 left-0 animate-spin`}></div>
      </div>
      <p className="mt-4 text-gray-400">{text}</p>
    </div>
  )
}

export default LoadingSpinner