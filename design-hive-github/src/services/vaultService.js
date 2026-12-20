import { supabase, isSupabaseConfigured } from '../lib/supabase';

const BUCKET = 'private-vault';

export async function uploadPrivateFile({ file, projectId = 'general', fileType = 'original' }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Cloud Vault requires Supabase configuration.');
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Please sign in with Google to store private files.');

  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storagePath = `${user.id}/${projectId}/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, file, { upsert: false });

  if (uploadError) throw uploadError;

  const { data: record, error: dbError } = await supabase
    .from('user_files')
    .insert({
      user_id: user.id,
      project_id: projectId,
      file_name: file.name,
      storage_path: storagePath,
      file_type: fileType,
      size_bytes: file.size,
    })
    .select()
    .single();

  if (dbError) throw dbError;
  return record;
}

export async function listMyPrivateFiles(projectId = null) {
  if (!isSupabaseConfigured || !supabase) return [];
  let query = supabase
    .from('user_files')
    .select('*')
    .order('created_at', { ascending: false });

  if (projectId) query = query.eq('project_id', projectId);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getPrivateFileUrl(storagePath, expiresInSeconds = 3600) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase not configured.');
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error) throw error;
  return data.signedUrl;
}

export async function deletePrivateFile(fileRecord) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.storage.from(BUCKET).remove([fileRecord.storage_path]);
  const { error } = await supabase.from('user_files').delete().eq('id', fileRecord.id);
  if (error) throw error;
}
