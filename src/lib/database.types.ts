// Auto-generated types for Supabase database

export interface Disease {
    id: string;
    name: string;
    description: string | null;
    symptoms: string[] | null; // JSON array of symptom names
    treatments: string[] | null; // JSON array of treatment IDs
    prevention: string[] | null;
    causes: string[] | null;
    complications: string[] | null;
    diagnosis_method: string | null;
    symptom_weights: Record<string, number> | null; // { "fever": 95, "headache": 70 }
}

export interface Symptom {
    id: string;
    name: string;
    name_ar: string | null;
    name_en: string | null;
    category: string;
    severities: { level: string; description: string }[] | null;
    is_critical: boolean;
}

export interface Treatment {
    id: string;
    name: string;
    description: string | null;
    type: string;
    dosage: string | null;
    instructions: string | null;
    duration: string | null;
    side_effects: string[] | null;
    precautions: string[] | null;
    price: number | null;
}

export interface Diagnosis {
    id: string;
    created_at: string;
    governorate: string | null;
    age: number | null;
    gender: string | null;
    disease_id: string | null;
    disease_name: string | null;
    is_emergency: boolean;
    symptoms: string[] | null;
}

// Database interface for Supabase client
export interface Database {
    public: {
        Tables: {
            diseases: {
                Row: Disease;
                Insert: Omit<Disease, 'id'> & { id?: string };
                Update: Partial<Disease>;
            };
            symptoms: {
                Row: Symptom;
                Insert: Omit<Symptom, 'id'> & { id?: string };
                Update: Partial<Symptom>;
            };
            treatments: {
                Row: Treatment;
                Insert: Omit<Treatment, 'id'> & { id?: string };
                Update: Partial<Treatment>;
            };
            diagnoses: {
                Row: Diagnosis;
                Insert: Omit<Diagnosis, 'id' | 'created_at'>;
                Update: Partial<Diagnosis>;
            };
        };
    };
}
