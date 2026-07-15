import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import PasswordInput from "@/components/PasswordInput";
import ErrorAlert from "@/components/ErrorAlert";
import ErrorMessage from "@/components/ErrorMessage";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) return;

    setServerError("");

    const { error } = await authClient.resetPassword({
      newPassword: data.password,
      token,
    });

    if (error) {
      setServerError(error.message ?? "Failed to reset password");
      return;
    }

    setDone(true);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="w-full max-w-[400px] px-4 animate-in-page">
        <div className="flex flex-col items-center mb-10">
          <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center mb-5">
            <span className="text-primary-foreground font-bold text-xl">H</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Set a new password
          </h1>
          <p className="text-muted-foreground text-sm mt-1.5 text-center">
            Choose a strong password for your account
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>New password</CardTitle>
            <CardDescription>
              Your new password must be different from previous ones
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!token ? (
              <ErrorAlert message="This reset link is invalid or has expired." />
            ) : done ? (
              <div className="flex flex-col items-center gap-4 py-4 text-center">
                <CheckCircle2 className="h-10 w-10 text-primary" />
                <p className="text-sm text-muted-foreground">
                  Your password has been reset successfully.
                </p>
                <Button className="w-full" onClick={() => navigate("/login")}>
                  Continue to sign in
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                {serverError && (
                  <ErrorAlert message={serverError} className="mb-4" />
                )}
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="password">New password</Label>
                    <PasswordInput
                      id="password"
                      placeholder="Enter new password"
                      {...register("password")}
                    />
                    {errors.password && (
                      <ErrorMessage message={errors.password.message} />
                    )}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="confirmPassword">Confirm password</Label>
                    <PasswordInput
                      id="confirmPassword"
                      placeholder="Re-enter new password"
                      {...register("confirmPassword")}
                    />
                    {errors.confirmPassword && (
                      <ErrorMessage message={errors.confirmPassword.message} />
                    )}
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting && (
                      <Loader2 className="animate-spin mr-2 h-4 w-4" />
                    )}
                    {isSubmitting ? "Resetting..." : "Reset password"}
                  </Button>
                </div>
              </form>
            )}
            {!done && (
              <Link
                to="/login"
                className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to sign in
              </Link>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
