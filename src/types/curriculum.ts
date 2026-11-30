export type MaterialType = 'youtube' | 'powerpoint' | 'pdf' | 'word' | 'image' | 'external_link';

export interface LearningMaterial {
  material_id: number;
  topic_id: number;
  subtopic_id: number | null;
  material_title: string;
  material_description: string | null;
  material_type: MaterialType;
  material_url: string;
  file_name?: string | null;
  file_path?: string | null;
  external_url?: string | null;
  position: number;
  created_at?: string;
}

export interface Subtopic {
  subtopic_id: number;
  topic_id: number;
  subtopic_title: string;
  subtopic_description: string | null;
  position: number;
  created_at?: string;
  materials: LearningMaterial[];
}

export interface Topic {
  topic_id: number;
  class_id: number;
  topic_title: string;
  topic_description: string | null;
  position: number;
  created_at?: string;
  direct_materials: LearningMaterial[];
  subtopics: Subtopic[];
}

export interface ClassItem {
  class_id: number;
  instructor_id: number | null;
  class_name: string;
  class_description: string | null;
  class_code: string | null;
  subject: string | null;
  instructor_name: string | null;
  created_at?: string;
}

export interface ClassCurriculum extends ClassItem {
  topics: Topic[];
}
