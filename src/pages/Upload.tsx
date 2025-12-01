import { useState } from 'react';
import { ArrowLeft, Upload as UploadIcon, Image as ImageIcon, Loader2 } from 'lucide-react';
import { uploadComponent, updateComponent } from '../lib/api';

interface UploadProps {
  onBack: () => void;
  accessToken: string;
  editingComponent?: any;
}

const CATEGORIES = [
  'Buttons',
  'Cards',
  'Dashboards',
  'App Bars',
  'Forms',
  'Lists',
  'Navigation',
  'Dialogs',
  'Charts',
  'Other'
];

export function Upload({ onBack, accessToken, editingComponent }: UploadProps) {
  const [title, setTitle] = useState(editingComponent?.title || '');
  const [description, setDescription] = useState(editingComponent?.description || '');
  const [category, setCategory] = useState(editingComponent?.category || CATEGORIES[0]);
  const [tags, setTags] = useState(editingComponent?.tags?.join(', ') || '');
  const [code, setCode] = useState(editingComponent?.code || '');
  const [previewImage, setPreviewImage] = useState<string>(editingComponent?.previewImageURL || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const componentData = {
        title,
        description,
        category,
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        code,
        previewImage,
      };

      if (editingComponent) {
        await updateComponent(editingComponent.id, componentData, accessToken);
      } else {
        await uploadComponent(componentData, accessToken);
      }

      onBack();
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload component. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <h1 className="text-gray-900">
            {editingComponent ? 'Edit Component' : 'Upload New Component'}
          </h1>
          <p className="text-gray-600 mt-2">
            Share your Flutter UI component with the community
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Title */}
            <div>
              <label htmlFor="title" className="block mb-2 text-gray-900">
                Component Title *
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="e.g., Animated Login Button"
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block mb-2 text-gray-900">
                Description *
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                placeholder="Describe your component and its features..."
              />
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block mb-2 text-gray-900">
                Category *
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Tags */}
            <div>
              <label htmlFor="tags" className="block mb-2 text-gray-900">
                Tags
              </label>
              <input
                id="tags"
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="animation, material, gradient (comma-separated)"
              />
              <p className="text-sm text-gray-500 mt-1">
                Separate tags with commas
              </p>
            </div>

            {/* Code */}
            <div>
              <label htmlFor="code" className="block mb-2 text-gray-900">
                Flutter Code *
              </label>
              <textarea
                id="code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                rows={12}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none font-mono text-sm"
                placeholder="import 'package:flutter/material.dart';&#10;&#10;class MyWidget extends StatelessWidget {&#10;  @override&#10;  Widget build(BuildContext context) {&#10;    return Container();&#10;  }&#10;}"
              />
            </div>

            {/* Preview Image */}
            <div>
              <label className="block mb-2 text-gray-900">
                Preview Image *
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                {previewImage ? (
                  <div className="space-y-4">
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="max-h-64 mx-auto rounded-lg"
                    />
                    <label className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors">
                      <ImageIcon className="w-4 h-4" />
                      Change Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <label className="cursor-pointer">
                    <div className="flex flex-col items-center gap-2">
                      <ImageIcon className="w-12 h-12 text-gray-400" />
                      <p className="text-gray-600">Click to upload preview image</p>
                      <p className="text-sm text-gray-500">PNG, JPG up to 10MB</p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      required={!editingComponent}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={onBack}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {editingComponent ? 'Updating...' : 'Uploading...'}
                  </>
                ) : (
                  <>
                    <UploadIcon className="w-5 h-5" />
                    {editingComponent ? 'Update Component' : 'Upload Component'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
