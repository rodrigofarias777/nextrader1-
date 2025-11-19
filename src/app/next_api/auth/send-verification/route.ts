
import { NextRequest } from 'next/server';
import { requestMiddleware, validateRequestBody, sendVerificationEmail } from '@/lib/api-utils';
import { createSuccessResponse, createErrorResponse } from '@/lib/create-response';
import { generateVerificationCode, hashString } from '@/lib/server-utils';
import { authCrudOperations } from '@/lib/auth';
import { z } from 'zod';

const sendVerificationSchema = z.object({
  email: z.string().email('Por favor, insira um endereço de email válido'),
  type: z.enum(['register', 'reset-password']),
});

export const POST = requestMiddleware(async (request: NextRequest) => {
  try {
    const body = await validateRequestBody(request);
    const validatedData = sendVerificationSchema.parse(body);

    const { usersCrud, userPasscodeCrud } = await authCrudOperations();

    if (validatedData.type === 'register') {
      const existingUsers = await usersCrud.findMany({ email: validatedData.email });
      if (existingUsers && existingUsers.length > 0) {
        return createErrorResponse({
          errorMessage: 'Este endereço de email já foi registrado',
          status: 409,
        });
      }
    }

    if (validatedData.type === 'reset-password') {
      const existingUsers = await usersCrud.findMany({ email: validatedData.email });
      if (existingUsers && existingUsers.length === 0) {
        return createErrorResponse({
          errorMessage: 'Este usuário não está registrado',
          status: 400,
        });
      }
    }

    const code = generateVerificationCode();
    const hashedCode = await hashString(code);

    await userPasscodeCrud.create({
      pass_object: validatedData.email,
      passcode: hashedCode,
    });

    const emailSent = await sendVerificationEmail(validatedData.email, code);
    
    if (!emailSent) {
      return createErrorResponse({
        errorMessage: 'Falha ao enviar o email. Tente novamente mais tarde',
        status: 500,
      });
    }

    return createSuccessResponse(true);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return createErrorResponse({
        errorMessage: error.errors[0].message,
        status: 400,
      });
    }

    console.error('Send verification error:', error);
    return createErrorResponse({
      errorMessage: 'Falha ao enviar o email. Tente novamente mais tarde',
      status: 500,
    });
  }
}, false);
