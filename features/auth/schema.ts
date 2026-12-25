import { z } from "zod";

export const registerSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(1, "Введите имя")
    .max(100, "Максимум 100 символов"),

  email: z.email("Введите корректный email"),

  password: z
    .string()
    .min(8, "Минимум 8 символов"),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const tokensSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
});

export const loginSchema = z.object({
  email: z.email("Введите корректный email"),

  password: z.string().min(1, "Введите пароль"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const userSchema = z.object({
  id: z.string(),
  email: z.email(),
  display_name: z.string(),
  avatar_url: z.string().nullable(),
  is_active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type User = z.infer<typeof userSchema>;

export const updateProfileSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(1, "Введите имя")
    .max(100, "Максимум 100 символов"),
});

export type UpdateProfileInput = z.infer<
  typeof updateProfileSchema>;

export const changePasswordSchema = z
  .object({
    current_password: z
      .string()
      .min(1, "Введите текущий пароль"),

    new_password: z
      .string()
      .min(8, "Минимум 8 символов"),

    confirm_password: z
      .string()
      .min(1, "Подтвердите новый пароль"),
  })
  .refine(
    (data) => data.new_password === data.confirm_password,
    {
      message: "Пароли не совпадают",
      path: ["confirm_password"],
    }
  );

export type ChangePasswordInput = z.infer<
  typeof changePasswordSchema>;