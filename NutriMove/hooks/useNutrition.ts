import { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api.service';
import { nutritionService } from '../services/nutrition.service';
import { useAuth } from './useAuth';

export interface FoodResult {
  food_name: string;
  confidence: string;
  confidence_score: number;
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    serving?: string;
    note?: string;
  };
  imageUri?: string;
}

export interface DailyNutrition {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export const useNutrition = () => {
  const { user } = useAuth();
  const [analyzing, setAnalyzing] = useState(false);
  const [lastResult, setLastResult] = useState<FoodResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dailyNutrition, setDailyNutrition] = useState<DailyNutrition>({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  });
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadDailyData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data: logs, error: logsError } = await nutritionService.getNutritionLogs(user.id, today);
      if (logsError) throw logsError;

      const { data: summary, error: summaryError } = await nutritionService.getDailyNutrition(user.id, today);
      if (summaryError) throw summaryError;

      setRecentLogs(logs || []);
      setDailyNutrition(summary || { calories: 0, protein: 0, carbs: 0, fat: 0 });
      setError(null);
    } catch (e) {
      console.error('Failed to load daily data:', e);
      setError(e instanceof Error ? e.message : 'Failed to load meals.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDailyData();
  }, [loadDailyData]);

  const analyzeFood = useCallback(async (imageUri: string) => {
    setAnalyzing(true);
    setError(null);
    setLastResult(null);

    try {
      const result = await apiService.recognizeFood(imageUri);

      if (!result.success) {
        throw new Error(result.error || 'Recognition failed');
      }

      const foodResult: FoodResult = {
        food_name: result.food_name,
        confidence: result.confidence,
        confidence_score: result.confidence_score,
        nutrition: result.nutrition,
        imageUri,
      };

      setLastResult(foodResult);
      return foodResult;
    } catch (e: any) {
      const msg = e.message || 'Failed to analyze food';
      setError(msg);
      throw e;
    } finally {
      setAnalyzing(false);
    }
  }, []);

  const saveMeal = useCallback(async (mealType: string) => {
    if (!user) {
      throw new Error('You must be signed in to save a meal.');
    }
    if (!lastResult) {
      throw new Error('There is no analyzed meal to save.');
    }

    try {
      const today = new Date().toISOString().split('T')[0];
      const { data: savedLog, error } = await nutritionService.addNutritionLog({
        user_id: user.id,
        meal_type: mealType,
        calories: lastResult.nutrition.calories,
        protein: lastResult.nutrition.protein,
        carbs: lastResult.nutrition.carbs,
        fat: lastResult.nutrition.fat,
        date: today,
      });

      if (error) throw error;
      if (!savedLog) throw new Error('Supabase did not return the saved meal.');

      setRecentLogs((logs) => [savedLog, ...logs]);
      setDailyNutrition((current) => ({
        calories: current.calories + savedLog.calories,
        protein: current.protein + savedLog.protein,
        carbs: current.carbs + savedLog.carbs,
        fat: current.fat + savedLog.fat,
      }));
      setLastResult(null);
      setError(null);
    } catch (e: any) {
      setError(e.message || 'Failed to save meal');
      throw e;
    }
  }, [user, lastResult]);

  const dismissResult = useCallback(() => {
    setLastResult(null);
    setError(null);
  }, []);

  return {
    analyzing,
    lastResult,
    error,
    dailyNutrition,
    recentLogs,
    loading,
    analyzeFood,
    saveMeal,
    dismissResult,
    refresh: loadDailyData,
  };
};
