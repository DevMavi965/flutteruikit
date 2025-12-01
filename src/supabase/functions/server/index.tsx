import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

const BUCKET_NAME = 'make-b176720a-flutter-components';

// Health check endpoint
app.get('/make-server-b176720a/health', (c) => {
  return c.json({ status: 'ok', message: 'Server is running' });
});

// Sign up route
app.post('/make-server-b176720a/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      email_confirm: true // Auto-confirm since email server is not configured
    });

    if (error) {
      console.error('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }

    // Store user profile in KV store
    await kv.set(`profile:${data.user.id}`, {
      id: data.user.id,
      email: data.user.email,
      name,
      createdAt: new Date().toISOString()
    });

    return c.json({ user: data.user });
  } catch (error) {
    console.error('Signup error:', error);
    return c.json({ error: 'Failed to sign up' }, 500);
  }
});

// Upload component
app.post('/make-server-b176720a/upload-component', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { title, description, category, tags, code, previewImage } = body;

    const componentId = crypto.randomUUID();
    let previewImageURL = '';

    // Upload image to Supabase Storage if provided
    if (previewImage) {
      try {
        // previewImage is base64 data URL
        const base64Data = previewImage.split(',')[1];
        const imageBuffer = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
        
        const filename = `${componentId}-${Date.now()}.png`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(filename, imageBuffer, {
            contentType: 'image/png',
            upsert: false
          });

        if (uploadError) {
          console.error('Image upload error:', uploadError);
        } else {
          // Get signed URL
          const { data: urlData } = await supabase.storage
            .from(BUCKET_NAME)
            .createSignedUrl(filename, 60 * 60 * 24 * 365 * 10); // 10 years
          
          if (urlData) {
            previewImageURL = urlData.signedUrl;
          }
        }
      } catch (error) {
        console.error('Error processing image:', error);
      }
    }

    const component = {
      id: componentId,
      title,
      description,
      category,
      tags: tags || [],
      code,
      previewImageURL,
      authorId: user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(`component:${componentId}`, component);

    return c.json({ component });
  } catch (error) {
    console.error('Upload component error:', error);
    return c.json({ error: 'Failed to upload component' }, 500);
  }
});

// Get all components
app.get('/make-server-b176720a/components', async (c) => {
  try {
    const components = await kv.getByPrefix('component:');
    
    // Sort by newest first
    const sortedComponents = components.sort((a: any, b: any) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return c.json({ components: sortedComponents });
  } catch (error) {
    console.error('Get components error:', error);
    return c.json({ error: 'Failed to get components' }, 500);
  }
});

// Get single component
app.get('/make-server-b176720a/component/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const component = await kv.get(`component:${id}`);

    if (!component) {
      return c.json({ error: 'Component not found' }, 404);
    }

    // Get author profile
    const profile = await kv.get(`profile:${component.authorId}`);

    return c.json({ component, author: profile });
  } catch (error) {
    console.error('Get component error:', error);
    return c.json({ error: 'Failed to get component' }, 500);
  }
});

// Get user's components
app.get('/make-server-b176720a/user-components/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    const allComponents = await kv.getByPrefix('component:');
    
    const userComponents = allComponents.filter((comp: any) => comp.authorId === userId);
    
    return c.json({ components: userComponents });
  } catch (error) {
    console.error('Get user components error:', error);
    return c.json({ error: 'Failed to get user components' }, 500);
  }
});

// Update component
app.put('/make-server-b176720a/component/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const id = c.req.param('id');
    const component = await kv.get(`component:${id}`);

    if (!component) {
      return c.json({ error: 'Component not found' }, 404);
    }

    if (component.authorId !== user.id) {
      return c.json({ error: 'Forbidden' }, 403);
    }

    const body = await c.req.json();
    const { title, description, category, tags, code, previewImage } = body;

    let previewImageURL = component.previewImageURL;

    // Upload new image if provided
    if (previewImage && previewImage.startsWith('data:')) {
      try {
        const base64Data = previewImage.split(',')[1];
        const imageBuffer = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
        
        const filename = `${id}-${Date.now()}.png`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(filename, imageBuffer, {
            contentType: 'image/png',
            upsert: false
          });

        if (!uploadError && uploadData) {
          const { data: urlData } = await supabase.storage
            .from(BUCKET_NAME)
            .createSignedUrl(filename, 60 * 60 * 24 * 365 * 10);
          
          if (urlData) {
            previewImageURL = urlData.signedUrl;
          }
        }
      } catch (error) {
        console.error('Error updating image:', error);
      }
    }

    const updatedComponent = {
      ...component,
      title,
      description,
      category,
      tags: tags || [],
      code,
      previewImageURL,
      updatedAt: new Date().toISOString()
    };

    await kv.set(`component:${id}`, updatedComponent);

    return c.json({ component: updatedComponent });
  } catch (error) {
    console.error('Update component error:', error);
    return c.json({ error: 'Failed to update component' }, 500);
  }
});

// Delete component
app.delete('/make-server-b176720a/component/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const id = c.req.param('id');
    const component = await kv.get(`component:${id}`);

    if (!component) {
      return c.json({ error: 'Component not found' }, 404);
    }

    if (component.authorId !== user.id) {
      return c.json({ error: 'Forbidden' }, 403);
    }

    await kv.del(`component:${id}`);

    return c.json({ success: true });
  } catch (error) {
    console.error('Delete component error:', error);
    return c.json({ error: 'Failed to delete component' }, 500);
  }
});

// Get user profile
app.get('/make-server-b176720a/profile/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    const profile = await kv.get(`profile:${userId}`);

    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    return c.json({ profile });
  } catch (error) {
    console.error('Get profile error:', error);
    return c.json({ error: 'Failed to get profile' }, 500);
  }
});

Deno.serve(app.fetch);