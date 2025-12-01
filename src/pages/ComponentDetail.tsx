import { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, User, Tag, Edit, Trash2 } from 'lucide-react';
import { CodeBlock } from '../components/CodeBlock';
import { ComponentCard } from '../components/ComponentCard';
import { getComponent, getComponents, deleteComponent, getUserProfile } from '../lib/api';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { User as SupabaseUser } from '@supabase/supabase-js';

interface ComponentDetailProps {
  componentId: string;
  onBack: () => void;
  onNavigateToComponent: (id: string) => void;
  onEdit: (component: any) => void;
  user: SupabaseUser | null;
  accessToken: string | null;
}

export function ComponentDetail({
  componentId,
  onBack,
  onNavigateToComponent,
  onEdit,
  user,
  accessToken
}: ComponentDetailProps) {
  const [component, setComponent] = useState<any>(null);
  const [author, setAuthor] = useState<any>(null);
  const [relatedComponents, setRelatedComponents] = useState<any[]>([]);
  const [relatedAuthors, setRelatedAuthors] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadComponentData();
  }, [componentId]);

  const loadComponentData = async () => {
    try {
      const { component: fetchedComponent, author: fetchedAuthor } = await getComponent(componentId);
      setComponent(fetchedComponent);
      setAuthor(fetchedAuthor);

      // Load related components (same category)
      const { components: allComponents } = await getComponents();
      const related = allComponents
        .filter((c: any) => c.id !== componentId && c.category === fetchedComponent.category)
        .slice(0, 3);
      
      setRelatedComponents(related);

      // Load related authors
      const authorIds = [...new Set(related.map((c: any) => c.authorId))];
      const authorProfiles: Record<string, any> = {};

      for (const authorId of authorIds) {
        try {
          const { profile } = await getUserProfile(authorId);
          authorProfiles[authorId] = profile;
        } catch (err) {
          console.error('Failed to load related author profile:', err);
        }
      }

      setRelatedAuthors(authorProfiles);
    } catch (error) {
      console.error('Failed to load component:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!accessToken || !window.confirm('Are you sure you want to delete this component?')) {
      return;
    }

    setDeleting(true);
    try {
      await deleteComponent(componentId, accessToken);
      onBack();
    } catch (error) {
      console.error('Failed to delete component:', error);
      alert('Failed to delete component. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!component) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Component not found</p>
          <button
            onClick={onBack}
            className="text-blue-600 hover:text-blue-700"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  const isOwner = user && user.id === component.authorId;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to components
        </button>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Preview & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Preview Image */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="aspect-video bg-gray-100">
                {component.previewImageURL ? (
                  <ImageWithFallback
                    src={component.previewImageURL}
                    alt={component.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No preview available
                  </div>
                )}
              </div>
            </div>

            {/* Code Block */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="mb-4 text-gray-900">Flutter Code</h2>
              <CodeBlock code={component.code} language="dart" />
            </div>

            {/* Related Components */}
            {relatedComponents.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="mb-4 text-gray-900">Related Components</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {relatedComponents.map((related) => (
                    <ComponentCard
                      key={related.id}
                      component={related}
                      author={relatedAuthors[related.authorId]}
                      onClick={() => onNavigateToComponent(related.id)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Info */}
          <div className="space-y-6">
            {/* Title & Actions */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h1 className="mb-2 text-gray-900">{component.title}</h1>
              <p className="text-gray-600 mb-4">{component.description}</p>

              {isOwner && (
                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => onEdit(component)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    {deleting ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              )}

              {/* Category */}
              <div className="mb-4">
                <span className="inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-lg">
                  {component.category}
                </span>
              </div>

              {/* Tags */}
              {component.tags && component.tags.length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Tag className="w-4 h-4 text-gray-600" />
                    <span className="text-sm text-gray-700">Tags</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {component.tags.map((tag: string, index: number) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Author */}
              {author && (
                <div className="mb-4 pb-4 border-b border-gray-200">
                  <div className="flex items-center gap-2 mb-1">
                    <User className="w-4 h-4 text-gray-600" />
                    <span className="text-sm text-gray-700">Author</span>
                  </div>
                  <p className="text-gray-900">{author.name}</p>
                </div>
              )}

              {/* Date */}
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>
                  Created {new Date(component.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
