import React, { useState } from 'react'
import { X, Image, Globe, Lock } from 'lucide-react'

const PlaylistForm = ({ 
  initialData = null, 
  onSubmit, 
  onCancel,
  isLoading = false 
}) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    is_public: initialData?.is_public ?? true,
    cover_image: initialData?.cover_image || ''
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      alert('Playlist name is required')
      return
    }
    onSubmit(formData)
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900 rounded-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-xl font-bold text-white">
            {initialData ? 'Edit Playlist' : 'Create New Playlist'}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-800 rounded-full transition"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {/* Cover Image Preview */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Cover Image (URL)
            </label>
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center overflow-hidden">
                {formData.cover_image ? (
                  <img
                    src={formData.cover_image}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.nextElementSibling.style.display = 'flex'
                    }}
                  />
                ) : null}
                <div className={`${formData.cover_image ? 'hidden' : 'flex'} items-center justify-center`}>
                  <Image className="w-8 h-8 text-gray-400" />
                </div>
              </div>
              <div className="flex-1">
                <input
                  type="url"
                  name="cover_image"
                  value={formData.cover_image}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Optional. Leave empty for default cover
                </p>
              </div>
            </div>
          </div>

          {/* Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Playlist Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="My Awesome Playlist"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              required
            />
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your playlist..."
              rows="3"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            />
          </div>

          {/* Privacy */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-400 mb-3">
              Privacy
            </label>
            <div className="flex gap-4">
              <label className="flex-1">
                <input
                  type="radio"
                  name="is_public"
                  checked={formData.is_public}
                  onChange={() => setFormData(prev => ({ ...prev, is_public: true }))}
                  className="hidden peer"
                />
                <div className="p-4 border-2 border-gray-700 rounded-lg cursor-pointer peer-checked:border-primary peer-checked:bg-primary/10 transition">
                  <div className="flex items-center gap-2 mb-2">
                    <Globe className="w-5 h-5 text-gray-400 peer-checked:text-primary" />
                    <span className="font-medium text-white">Public</span>
                  </div>
                  <p className="text-sm text-gray-400">
                    Anyone can view and listen
                  </p>
                </div>
              </label>
              
              <label className="flex-1">
                <input
                  type="radio"
                  name="is_public"
                  checked={!formData.is_public}
                  onChange={() => setFormData(prev => ({ ...prev, is_public: false }))}
                  className="hidden peer"
                />
                <div className="p-4 border-2 border-gray-700 rounded-lg cursor-pointer peer-checked:border-primary peer-checked:bg-primary/10 transition">
                  <div className="flex items-center gap-2 mb-2">
                    <Lock className="w-5 h-5 text-gray-400 peer-checked:text-primary" />
                    <span className="font-medium text-white">Private</span>
                  </div>
                  <p className="text-sm text-gray-400">
                    Only you can view and listen
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-white transition"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-primary hover:bg-primary/80 rounded-lg text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : initialData ? 'Update Playlist' : 'Create Playlist'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PlaylistForm