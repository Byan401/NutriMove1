from supabase import create_client, Client
from dotenv import load_dotenv
import os

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))

class SupabaseDB:
    def __init__(self):
        url = os.getenv("SUPABASE_URL")
        key = os.getenv("SUPABASE_KEY")
        self.url = url
        self.key = key
        
        if not url or not key:
            print("⚠️ Warning: SUPABASE_URL or SUPABASE_KEY not found in .env")
            self.client = None
        else:
            self.client: Client = create_client(url, key)
            print("✅ Supabase connected successfully")

    def client_for_user(self, access_token: str):
        """Create a request-scoped client so RLS can evaluate auth.uid()."""
        if not self.url or not self.key:
            return None
        client = create_client(self.url, self.key)
        client.postgrest.auth(access_token)
        return client
    
    # ========== PROFILES ==========
    def get_profile(self, user_id: str):
        """جلب بيانات المستخدم"""
        if not self.client:
            return None
        response = self.client.table('profiles').select('*').eq('id', user_id).execute()
        return response.data[0] if response.data else None
    
    def update_profile(self, user_id: str, data: dict):
        """تحديث بيانات المستخدم"""
        if not self.client:
            return None
        response = self.client.table('profiles').update(data).eq('id', user_id).execute()
        return response.data
    
    def create_profile(self, profile_data: dict):
        """إنشاء بروفايل جديد"""
        if not self.client:
            return None
        response = self.client.table('profiles').insert(profile_data).execute()
        return response.data
    
    # ========== WORKOUTS ==========
    def get_workouts(self, user_id: str, limit: int = 20):
        """جلب تمارين المستخدم"""
        if not self.client:
            return []
        response = self.client.table('workouts')\
            .select('*')\
            .eq('user_id', user_id)\
            .order('date', desc=True)\
            .limit(limit)\
            .execute()
        return response.data
    
    def add_workout(self, workout_data: dict):
        """إضافة تمرين جديد"""
        if not self.client:
            return None
        response = self.client.table('workouts').insert(workout_data).execute()
        return response.data
    
    def delete_workout(self, workout_id: str, user_id: str):
        """حذف تمرين"""
        if not self.client:
            return None
        response = self.client.table('workouts')\
            .delete()\
            .eq('id', workout_id)\
            .eq('user_id', user_id)\
            .execute()
        return response.data
    
    # ========== NUTRITION LOGS ==========
    def get_nutrition_logs(self, user_id: str, date: str = None, access_token: str = None):
        """جلب سجل التغذية"""
        client = self.client_for_user(access_token) if access_token else self.client
        if not client:
            raise RuntimeError("Supabase is not configured. Set SUPABASE_URL and SUPABASE_KEY.")
        query = client.table('nutrition_logs').select('*').eq('user_id', user_id)
        
        if date:
            query = query.eq('date', date)
        
        response = query.order('created_at', desc=True).execute()
        return response.data
    
    def add_nutrition_log(self, log_data: dict, access_token: str = None):
        """إضافة سجل تغذية"""
        if not self.client:
            raise RuntimeError("Supabase is not configured. Set SUPABASE_URL and SUPABASE_KEY.")
        client = self.client_for_user(access_token) if access_token else None
        if not client:
            raise ValueError("Authenticated Supabase token required")
        response = client.table('nutrition_logs').insert(log_data).select().single().execute()
        if not response.data:
            raise RuntimeError("Supabase did not return the saved nutrition log.")
        return response.data
    
    def get_daily_nutrition_summary(self, user_id: str, date: str, access_token: str = None):
        """ملخص التغذية اليومية"""
        logs = self.get_nutrition_logs(user_id, date, access_token)
        
        total = {
            'calories': sum(log.get('calories', 0) for log in logs),
            'protein': sum(log.get('protein', 0) for log in logs),
            'carbs': sum(log.get('carbs', 0) for log in logs),
            'fat': sum(log.get('fat', 0) for log in logs),
            'meals_count': len(logs)
        }
        return total
    
    # ========== PROGRESS TRACKING ==========
    def get_progress(self, user_id: str, limit: int = 30):
        """جلب سجل التقدم"""
        if not self.client:
            return []
        response = self.client.table('progress_tracking')\
            .select('*')\
            .eq('user_id', user_id)\
            .order('date', desc=True)\
            .limit(limit)\
            .execute()
        return response.data
    
    def add_progress(self, progress_data: dict):
        """إضافة سجل تقدم"""
        if not self.client:
            return None
        response = self.client.table('progress_tracking').insert(progress_data).execute()
        return response.data
    
    def get_weight_progress(self, user_id: str):
        """جلب تقدم الوزن فقط"""
        progress = self.get_progress(user_id)
        return [
            {'date': p['date'], 'weight': p['weight']} 
            for p in progress if p.get('weight')
        ]
    
    # ========== NUTRITION TABLE (CSV) ==========
    def search_foods(self, query: str, limit: int = 10):
        """البحث في جدول الأطعمة"""
        if not self.client:
            return []
        response = self.client.table('nuti_table')\
            .select('*')\
            .ilike('description', f'%{query}%')\
            .limit(limit)\
            .execute()
        return response.data
    
    def get_food_by_id(self, food_id: int):
        """جلب طعام محدد"""
        if not self.client:
            return None
        response = self.client.table('nuti_table')\
            .select('*')\
            .eq('id', food_id)\
            .execute()
        return response.data[0] if response.data else None

# ========== إنشاء instance ==========
# هذا السطر مهم جداً! ✅
db = SupabaseDB()