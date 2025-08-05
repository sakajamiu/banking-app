import { useForm, UseFormReturn, FieldValues } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

interface UseValidatedFormOptions<T extends FieldValues> {
  schema: yup.ObjectSchema<any>;
  defaultValues?: Partial<T>;
  mode?: 'onChange' | 'onBlur' | 'onSubmit' | 'onTouched' | 'all';
}

interface UseValidatedFormReturn<T extends FieldValues> extends UseFormReturn<T> {
  isFormValid: boolean;
  hasErrors: boolean;
}

export function useValidatedForm<T extends FieldValues>({
  schema,
  defaultValues,
  mode = 'onChange',
}: UseValidatedFormOptions<T>): UseValidatedFormReturn<T> {
  const form = useForm<T>({
    resolver: yupResolver(schema) as any,
    defaultValues: defaultValues as any,
    mode,
  });

  const {
    formState: { errors, isValid },
  } = form;

  return {
    ...form,
    isFormValid: isValid && Object.keys(errors).length === 0,
    hasErrors: Object.keys(errors).length > 0,
  };
}

// Specific form hooks for different forms
export const useLoginForm = (defaultValues?: { username: string; password: string }) => {
  const { loginSchema } = require('@/src/utils/validation');
  return useValidatedForm({
    schema: loginSchema,
    defaultValues,
  });
};

export const useSignupForm = (defaultValues?: {
  name: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}) => {
  const { signupSchema } = require('@/src/utils/validation');
  return useValidatedForm({
    schema: signupSchema,
    defaultValues,
  });
};
