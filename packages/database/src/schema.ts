export type UserRow = {
  id: string;
  name: string;
  email: string;
  image_url: string | null;
  status: 'active' | 'suspended' | 'deleted';
  created_at: string;
  updated_at: string;
};

export type ProjectRow = {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  aspect_ratio: string;
  status: 'draft' | 'ready' | 'archived';
  revision: number;
  created_at: string;
  updated_at: string;
};

export type MediaAssetRow = {
  id: string;
  owner_id: string;
  project_id: string;
  original_filename: string;
  mime_type: string;
  file_size: number;
  duration_ms: number;
  width: number | null;
  height: number | null;
  storage_ref: string | null;
  status: 'pending_upload' | 'ready' | 'missing';
  created_at: string;
};

export type ClipRow = {
  id: string;
  project_id: string;
  source_asset_id: string;
  name: string;
  start_ms: number;
  end_ms: number;
  display_order: number;
  role: 'Main' | 'Retake' | 'Keep';
  edit_config: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type CaptionRow = {
  id: string;
  project_id: string;
  clip_id: string | null;
  text: string;
  start_ms: number;
  end_ms: number;
  style: 'Clean' | 'Highlight' | 'Bold';
  display_order: number;
};

export type ExportConfigRow = {
  id: string;
  project_id: string;
  resolution: string;
  format: 'MP4' | 'MOV';
  frame_rate: string;
  quality: 'Standard' | 'High';
  output_filename: string;
  updated_at: string;
};
