import * as yup from 'yup';

// Common validation patterns
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const USERNAME_REGEX = /^\w{3,20}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;

// Custom validation messages
const ValidationMessages = {
  REQUIRED: 'This field is required',
  EMAIL_INVALID: 'Please enter a valid email address',
  USERNAME_INVALID: 'Username must be 3-20 characters and contain only letters, numbers, and underscores',
  PASSWORD_MIN_LENGTH: 'Password must be at least 6 characters long',
  PASSWORD_WEAK: 'Password must contain at least one letter and one number',
  PASSWORD_MISMATCH: 'Passwords do not match',
  NAME_MIN_LENGTH: 'Name must be at least 2 characters long',
  NAME_MAX_LENGTH: 'Name must not exceed 50 characters',
} as const;

// Reusable validation rules
const validationRules = {
  email: yup
    .string()
    .required(ValidationMessages.REQUIRED)
    .matches(EMAIL_REGEX, ValidationMessages.EMAIL_INVALID)
    .max(255, 'Email must not exceed 255 characters'),

  username: yup
    .string()
    .required(ValidationMessages.REQUIRED)
    .matches(USERNAME_REGEX, ValidationMessages.USERNAME_INVALID),

  password: yup
    .string()
    .required(ValidationMessages.REQUIRED)
    .min(8, ValidationMessages.PASSWORD_MIN_LENGTH)
    .matches(PASSWORD_REGEX, ValidationMessages.PASSWORD_WEAK),

  name: yup
    .string()
    .required(ValidationMessages.REQUIRED)
    .min(2, ValidationMessages.NAME_MIN_LENGTH)
    .max(50, ValidationMessages.NAME_MAX_LENGTH)
    .trim(),

  confirmPassword: (passwordField: string = 'password') =>
    yup
      .string()
      .required(ValidationMessages.REQUIRED)
      .oneOf([yup.ref(passwordField)], ValidationMessages.PASSWORD_MISMATCH),
};

// Login form validation schema
export const loginValidationSchema = yup.object({
  username: yup
    .string()
    .required(ValidationMessages.REQUIRED)
    .trim(),
  password: yup
    .string()
    .required(ValidationMessages.REQUIRED),
});

// Signup form validation schema
export const signupValidationSchema = yup.object({
  name: validationRules.name,
  email: validationRules.email,
  username: validationRules.username,
  password: validationRules.password,
  confirmPassword: validationRules.confirmPassword('password'),
});

// Individual field validators for real-time validation
export const fieldValidators = {
  validateEmail: (email: string): string | null => {
    try {
      validationRules.email.validateSync(email);
      return null;
    } catch (error) {
      return error instanceof yup.ValidationError ? error.message : 'Invalid email';
    }
  },

  validateUsername: (username: string): string | null => {
    try {
      validationRules.username.validateSync(username);
      return null;
    } catch (error) {
      return error instanceof yup.ValidationError ? error.message : 'Invalid username';
    }
  },

  validatePassword: (password: string): string | null => {
    try {
      validationRules.password.validateSync(password);
      return null;
    } catch (error) {
      return error instanceof yup.ValidationError ? error.message : 'Invalid password';
    }
  },

  validateName: (name: string): string | null => {
    try {
      validationRules.name.validateSync(name);
      return null;
    } catch (error) {
      return error instanceof yup.ValidationError ? error.message : 'Invalid name';
    }
  },

  validatePasswordMatch: (password: string, confirmPassword: string): string | null => {
    if (password !== confirmPassword) {
      return ValidationMessages.PASSWORD_MISMATCH;
    }
    return null;
  },
};

// Password strength checker
export const getPasswordStrength = (password: string): {
  score: number;
  feedback: string[];
  isStrong: boolean;
} => {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) {
    score += 1;
  } else {
    feedback.push('Use at least 8 characters');
  }

  if (/[a-z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Add lowercase letters');
  }

  if (/[A-Z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Add uppercase letters');
  }

  if (/\d/.test(password)) {
    score += 1;
  } else {
    feedback.push('Add numbers');
  }

  if (/[@$!%*?&]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Add special characters (@$!%*?&)');
  }

  if (password.length >= 12) {
    score += 1;
  }

  return {
    score,
    feedback,
    isStrong: score >= 4,
  };
};

// Form validation utilities
export const getFormErrors = (error: yup.ValidationError): Record<string, string> => {
  const errors: Record<string, string> = {};
  
  if (error.inner) {
    error.inner.forEach((err) => {
      if (err.path) {
        errors[err.path] = err.message;
      }
    });
  } else if (error.path) {
    errors[error.path] = error.message;
  }
  
  return errors;
};

export { ValidationMessages, validationRules };
