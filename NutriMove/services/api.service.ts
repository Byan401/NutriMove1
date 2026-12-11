import 'expo-blob';

import { getApiUrl } from '../utils/constants';
import { supabase } from './supabase';

const getAuthHeaders = async (): Promise<Record<string, string>> => {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {};
};

export const apiService = {
  // ========== AI NUTRITION ==========

  async getNutritionPlan(userData: {
    age: number;
    weight: number;
    height: number;
    gender: string;
    goal: string;
    activity_level: string;
  }) {
    try {
      const response = await fetch(getApiUrl('/ai/nutrition-plan'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('❌ Nutrition plan error:', error);
      throw error;
    }
  },

  // ========== FOOD RECOGNITION ==========

  async recognizeFood(imageUri: string) {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const imageResponse = await fetch(imageUri);
      if (!imageResponse.ok) {
        throw new Error(`Could not read the selected image: ${imageResponse.status}`);
      }
      const imageBlob = await imageResponse.blob();

      const formData = new FormData();
      formData.append('file', imageBlob, 'food.jpg');

      const controller = new AbortController();
      timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout

      const response = await fetch(getApiUrl('/ai/recognize-food'), {
        method: 'POST',
        body: formData,
        signal: controller.signal,
        // Let RN set the multipart boundary automatically
      });

      if (!response.ok) {
        const body = await response.text();
        throw new Error(`Server error ${response.status}: ${body || 'No response body'}`);
      }
      return await response.json();
    } catch (error) {
      console.error('❌ Food recognition error:', error);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(
          'The image analysis timed out. Check that your phone and PC are on the same Wi-Fi.'
        );
      }
      throw error instanceof Error
        ? error
        : new Error('Could not connect to the food analysis server.');
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  },

  // ========== NUTRITION LOGS ==========

  async addNutritionLog(log: {
    user_id: string;
    image_url?: string;
    meal_type: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    ai_advice?: string;
    date: string;
  }) {
    const authHeaders = await getAuthHeaders();
    const response = await fetch(getApiUrl('/nutrition-logs'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify(log),
    });
    const result = await response.json();
    if (!response.ok || result.success === false) {
      throw new Error(result.detail || result.error || `Failed to save meal (${response.status})`);
    }
    return result;
  },

  async getNutritionLogs(userId: string, date?: string) {
    const authHeaders = await getAuthHeaders();
    const url = date
      ? getApiUrl(`/nutrition-logs/${userId}?date=${date}`)
      : getApiUrl(`/nutrition-logs/${userId}`);
    const response = await fetch(url, { headers: authHeaders });
    if (!response.ok) {
      const result = await response.json();
      throw new Error(result.detail || result.error || `Failed to load meals (${response.status})`);
    }
    return response.json();
  },

  // ========== WORKOUTS ==========

  async addWorkout(workout: {
    user_id: string;
    name: string;
    type: string;
    duration: number;
    calories_burned: number;
    date: string;
    notes?: string;
  }) {
    const response = await fetch(getApiUrl('/workouts'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(workout),
    });
    return response.json();
  },

  async getWorkouts(userId: string) {
    const response = await fetch(getApiUrl(`/workouts/${userId}`));
    return response.json();
  },

  // ========== HEALTH CHECK ==========

  async checkHealth() {
    try {
      const response = await fetch(getApiUrl('/health'));
      return await response.json();
    } catch (error) {
      console.error('Backend not reachable:', error);
      return { status: 'offline' };
    }
  },
};
