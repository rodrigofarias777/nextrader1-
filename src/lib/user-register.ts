
import CrudOperations from '@/lib/crud-operations';
import { generateAdminUserToken } from '@/lib/auth';

export async function userRegisterCallback(user: {
  id: string;
  email: string;
  role: string;
}): Promise<void> {
  try {
    const adminToken = await generateAdminUserToken();
    const traderProfilesCrud = new CrudOperations('trader_profiles', adminToken);

    const basicProfile = {
      user_id: parseInt(user.id),
      full_name: user.email.split('@')[0],
      initial_capital: 10000,
      current_capital: 10000,
      risk_percentage: 2.00,
      max_daily_loss: 500,
      max_weekly_loss: 1500,
      preferred_timezone: 'UTC',
      theme_preference: 'light',
      notification_enabled: true,
    };

    await traderProfilesCrud.create(basicProfile);
    console.log(`Created trader profile for user ${user.id}`);
  } catch (error) {
    console.error('Failed to create trader profile:', error);
  }
}
