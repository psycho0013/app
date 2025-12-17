import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Disease, Symptom, Treatment, Diagnosis } from '../lib/database.types';

// Hook to fetch all symptoms
export const useSymptoms = () => {
    const [symptoms, setSymptoms] = useState<Symptom[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchSymptoms = async () => {
            try {
                const { data, error } = await supabase
                    .from('symptoms')
                    .select('*')
                    .order('category');

                if (error) throw error;
                setSymptoms(data || []);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchSymptoms();
    }, []);

    return { symptoms, loading, error };
};

// Hook to fetch all diseases
export const useDiseases = () => {
    const [diseases, setDiseases] = useState<Disease[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDiseases = async () => {
            try {
                const { data, error } = await supabase
                    .from('diseases')
                    .select('*')
                    .order('name');

                if (error) throw error;
                setDiseases(data || []);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDiseases();
    }, []);

    return { diseases, loading, error };
};

// Hook to fetch treatments
export const useTreatments = () => {
    const [treatments, setTreatments] = useState<Treatment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchTreatments = async () => {
            try {
                const { data, error } = await supabase
                    .from('treatments')
                    .select('*')
                    .order('name');

                if (error) throw error;
                setTreatments(data || []);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchTreatments();
    }, []);

    return { treatments, loading, error };
};

// Hook for diagnosis matching algorithm
export const useDiagnosis = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const diagnose = useCallback(async (selectedSymptoms: string[]): Promise<{ disease: Disease; score: number }[]> => {
        setLoading(true);
        setError(null);

        try {
            // Fetch all diseases
            const { data, error: fetchError } = await supabase
                .from('diseases')
                .select('*');

            if (fetchError) throw fetchError;

            const diseases = (data || []) as Disease[];

            // Calculate match scores
            const results = diseases.map((disease) => {
                const diseaseSymptoms = disease.symptoms || [];
                const weights = disease.symptom_weights || {};

                let totalWeight = 0;
                let matchedWeight = 0;

                // Calculate weighted match
                diseaseSymptoms.forEach((symptom: string) => {
                    const weight = weights[symptom] || 50; // Default weight
                    totalWeight += weight;

                    if (selectedSymptoms.includes(symptom)) {
                        matchedWeight += weight;
                    }
                });

                const score = totalWeight > 0 ? (matchedWeight / totalWeight) * 100 : 0;

                return { disease, score };
            });

            // Sort by score descending and filter > 20%
            return results
                .filter(r => r.score > 20)
                .sort((a, b) => b.score - a.score)
                .slice(0, 5);

        } catch (err: any) {
            setError(err.message);
            return [];
        } finally {
            setLoading(false);
        }
    }, []);

    // Save diagnosis to history
    const saveDiagnosis = useCallback(async (diagnosisData: {
        symptoms: string[];
        disease_id: string;
        disease_name: string;
        age?: number;
        gender?: string;
        governorate?: string;
        is_emergency?: boolean;
    }) => {
        try {
            const { error } = await supabase.from('diagnoses').insert(diagnosisData as any);
            if (error) throw error;
            return true;
        } catch (err: any) {
            setError(err.message);
            return false;
        }
    }, []);

    return { diagnose, saveDiagnosis, loading, error };
};

// Hook to fetch symptoms by category
export const useSymptomsByCategory = () => {
    const { symptoms, loading, error } = useSymptoms();

    const groupedSymptoms = symptoms.reduce((acc, symptom) => {
        const category = symptom.category || 'أخرى';
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(symptom);
        return acc;
    }, {} as Record<string, Symptom[]>);

    return { groupedSymptoms, loading, error };
};
