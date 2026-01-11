import React from 'react'
import { Music, Mic, Filter } from 'lucide-react'

const CategoryFilter = ({ 
  activeCategory, 
  onCategoryChange,
  type = 'music' // 'music' or 'podcast'
}) => {
  const musicCategories = [
    { id: 'all', name: 'All Music', icon: <Music className="w-4 h-4" /> },
    { id: 'Pop', name: 'Pop' },
    { id: 'Rock', name: 'Rock' },
    { id: 'Hip Hop', name: 'Hip Hop' },
    { id: 'Electronic', name: 'Electronic' },
    { id: 'Jazz', name: 'Jazz' },
    { id: 'Classical', name: 'Classical' },
    { id: 'R&B', name: 'R&B' },
  ]

  const podcastCategories = [
    { id: 'all', name: 'All Podcasts', icon: <Mic className="w-4 h-4" /> },
    { id: 'Technology', name: 'Technology' },
    { id: 'Business', name: 'Business' },
    { id: 'Health', name: 'Health' },
    { id: 'Entertainment', name: 'Entertainment' },
    { id: 'Education', name: 'Education' },
    { id: 'News', name: 'News' },
    { id: 'Comedy', name: 'Comedy' },
  ]

  const categories = type === 'music' ? musicCategories : podcastCategories

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-5 h-5 text-gray-400" />
        <h3 className="text-lg font-semibold text-white">Filter by Category</h3>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
              activeCategory === category.id
                ? 'bg-primary text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            {category.icon && <span>{category.icon}</span>}
            <span>{category.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default CategoryFilter