
import { NextRequest } from 'next/server';
import { requestMiddleware, validateRequestBody } from '@/lib/api-utils';
import { createErrorResponse } from '@/lib/create-response';
import { createSuccessResponse } from '@/lib/create-response';
import { hashString } from '@/lib/server-utils';
import { z } from 'zod';
import { authCrudOperations } from '@/lib/auth';
import { userRegisterCallback } from '@/lib/user-register';

const registerSchema = z.object({
  email: z.string().email('Por favor, insira um endereço de email válido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

/**
 * User Registration API
 * 
 * This endpoint only operates on the users table for basic user data insertion (email, password, etc.).
 * If you have built user extension tables in your project (such as user details table, user configuration table, etc.),
 * please implement the corresponding extension table data insertion logic in the userRegisterCallback method.
 * 
 * @see /src/lib/user-register.ts - userRegisterCallback method implementation location
 */
export const POST = requestMiddleware(async (request: NextRequest) => {
  try {
    const body = await validateRequestBody(request);
    const validatedData = registerSchema.parse(body);

    const { usersCrud } = await authCrudOperations();

    // Check if user already exists
    const existingUser = await usersCrud.findMany({
      email: validatedData.email
    });

    if (existingUser && existingUser.length > 0) {
      return createErrorResponse({
        errorMessage: 'Usuário já registrado',
        status: 409,
      });
    }

    const hashedPassword = await hashString(validatedData.password);

    const userData = {
      email: validatedData.email,
      password: hashedPassword,
    };

    const user = await usersCrud.create(userData);

    // Custom extension hooks after user registration. 
    await userRegisterCallback(user);

    return createSuccessResponse(true);

  } catch (error) {
    if (error instanceof z.ZodError) {
      return createErrorResponse({
        errorMessage: error.errors[0].message,
        status: 400,
      });
    }

    console.error('Register error:', error);
    return createErrorResponse({
      errorMessage: 'Falha no cadastro. Tente novamente mais tarde',
      status: 500,
    });
  }
}, false);
