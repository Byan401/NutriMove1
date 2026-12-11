# NutriMove API

FastAPI backend for food recognition and nutrition tracking.

## Railway deployment

1. Create a Railway service from this repository.
2. Set the Dockerfile path to `backend/Dockerfile`.
3. Set the listening port to `8000`.
4. Add these variables:
   - `SUPABASE_URL`
   - `SUPABASE_KEY`
5. Generate a public Railway domain for the service.
6. Configure `/health` as the health check path.
7. Set this value in `NutriMove/.env`:

   ```env
   EXPO_PUBLIC_API_URL=https://YOUR-SERVICE.up.railway.app
   ```

8. Restart Expo:

   ```bash
   npx expo start -c
   ```
