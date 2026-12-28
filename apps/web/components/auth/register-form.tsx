"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useSignUp } from "@/features/auth/auth-queries";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { AuthAlert } from "./auth-alert";
import { PasswordInput } from "./password-input";
import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  registerSchema,
  type RegisterValues,
} from "./schemas";
import { SlowRequestNotice } from "./slow-request-notice";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type FormError = "connection" | "generic" | null;

export function RegisterForm() {
  const router = useRouter();
  const signUp = useSignUp();
  const [formError, setFormError] = useState<FormError>(null);
  const [retryAfterUntil, setRetryAfterUntil] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  useEffect(() => {
    if (retryAfterUntil === null) {
      return;
    }

    const timer = window.setTimeout(
      () => {
        setRetryAfterUntil(null);
      },
      Math.max(0, retryAfterUntil - Date.now()),
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [retryAfterUntil]);

  const isRateLimited = retryAfterUntil !== null;
  const isBusy = signUp.isPending;

  function onSubmit(values: RegisterValues) {
    if (isBusy || isRateLimited) {
      return;
    }

    setFormError(null);

    signUp.mutate(values, {
      onSuccess: () => {
        router.replace("/dashboard");
      },
      onError: (error) => {
        if (error instanceof ApiError) {
          if (error.code === "EMAIL_TAKEN") {
            setError(
              "email",
              {
                type: "server",
                message: "An account with this email already exists",
              },
              { shouldFocus: true },
            );
            return;
          }

          if (error.code === "RATE_LIMITED") {
            toast.error(
              "Too many requests. Please wait a moment and try again.",
            );

            if (
              error.retryAfterSeconds !== undefined &&
              error.retryAfterSeconds <= 60
            ) {
              setRetryAfterUntil(
                Date.now() + error.retryAfterSeconds * 1_000,
              );
            }

            return;
          }

          if (error.kind === "network") {
            setFormError("connection");
            return;
          }
        }

        setFormError("generic");
      },
    });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      aria-busy={isBusy || undefined}
    >
      {formError !== null ? (
        <div className="mb-5">
          {formError === "connection" ? (
            <AuthAlert tone="error">
              We could not reach SyncSpace. Check your connection and try again.
            </AuthAlert>
          ) : null}
          {formError === "generic" ? (
            <AuthAlert tone="error">Something went wrong. Try again.</AuthAlert>
          ) : null}
        </div>
      ) : null}

      {isBusy ? <SlowRequestNotice className="mb-5" /> : null}

      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            maxLength={NAME_MAX_LENGTH}
            disabled={isBusy}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "name-error" : undefined}
            className="h-11 lg:h-9"
            {...register("name")}
          />
          <FieldError
            id="name-error"
            className="text-xs"
            errors={[errors.name]}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={EMAIL_MAX_LENGTH}
            disabled={isBusy}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
            className="h-11 lg:h-9"
            {...register("email")}
          />
          <FieldError
            id="email-error"
            className="text-xs"
            errors={[errors.email]}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="••••••••"
            maxLength={PASSWORD_MAX_LENGTH}
            disabled={isBusy}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={
              errors.password ? "password-error" : "password-hint"
            }
            {...register("password")}
          />
          {errors.password ? (
            <FieldError
              id="password-error"
              className="text-xs"
              errors={[errors.password]}
            />
          ) : (
            <FieldDescription id="password-hint" className="text-xs">
              At least 8 characters
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>

      <Button
        type="submit"
        className="mt-6 h-11 w-full"
        disabled={isBusy || isRateLimited}
      >
        {isBusy ? (
          <>
            <LoaderCircle
              className="animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            Creating account…
          </>
        ) : (
          "Create account"
        )}
      </Button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className={cn(
            "rounded-sm font-medium text-primary underline-offset-4 hover:underline",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          )}
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
