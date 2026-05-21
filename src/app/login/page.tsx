"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Ticket, Mail, Lock, CheckCircle2 } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { login, loading, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, router]);

  // Show message if registered or session expired
  const isRegistered = searchParams.get("registered") === "true";
  const sessionExpiredMessage = searchParams.get("message");

  const validate = () => {
    const tempErrors: typeof errors = {};
    if (!email.trim()) {
      tempErrors.email = "El correo electrónico es requerido";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = "El correo electrónico no es válido";
    }

    if (!password) {
      tempErrors.password = "La contraseña es requerida";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    try {
      await login(email, password);
      showToast("¡Inicio de sesión exitoso!", "success");
    } catch (err: any) {
      setSubmitError(err.message || "Credenciales inválidas. Por favor intenta de nuevo.");
      showToast(err.message || "Error al iniciar sesión", "error");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative">
      <div className="sm:mx-auto sm:w-full sm:max-w-md flex flex-col items-center">
        <div className="flex items-center gap-2 mb-6">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-2.5 rounded-xl text-white shadow-lg shadow-purple-650/15">
            <Ticket className="w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">
            Mi Boleta
          </span>
        </div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        <Card className="py-8 px-6 sm:px-10" glow>
          <div className="mb-6 text-center">
            <h2 className="text-xl font-bold text-slate-100">Bienvenido de nuevo</h2>
            <p className="mt-1.5 text-xs text-slate-400">
              Ingresa tus credenciales para acceder a tus sorteos
            </p>
          </div>

          {isRegistered && (
            <div className="mb-5 p-3.5 bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>¡Registro completado con éxito! Inicia sesión para continuar.</span>
            </div>
          )}

          {sessionExpiredMessage && (
            <div className="mb-5 p-3.5 bg-amber-950/40 border border-amber-500/30 text-amber-300 rounded-xl text-xs">
              {sessionExpiredMessage}
            </div>
          )}

          {submitError && (
            <div className="mb-5 p-3.5 bg-rose-950/40 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-medium">
              {submitError}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <Input
              label="Correo electrónico"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors({ ...errors, email: undefined });
              }}
              error={errors.email}
              leftIcon={<Mail className="w-4 h-4" />}
              placeholder="correo@ejemplo.com"
              disabled={loading}
            />

            <Input
              label="Contraseña"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors({ ...errors, password: undefined });
              }}
              error={errors.password}
              leftIcon={<Lock className="w-4 h-4" />}
              placeholder="••••••••"
              disabled={loading}
            />

            <div>
              <Button
                type="submit"
                className="w-full"
                loading={loading}
              >
                Ingresar
              </Button>
            </div>
          </form>

          <div className="mt-6 text-center text-xs text-slate-400">
            ¿No tienes una cuenta?{" "}
            <Link href="/register" className="font-semibold text-purple-400 hover:text-purple-300 transition-colors">
              Regístrate aquí
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
