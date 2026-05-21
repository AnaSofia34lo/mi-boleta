"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Ticket, User, Mail, Lock } from "lucide-react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { register, loading, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, router]);

  const validate = () => {
    const tempErrors: typeof errors = {};
    if (!name.trim()) {
      tempErrors.name = "El nombre completo es requerido";
    } else if (name.trim().length < 2 || name.trim().length > 80) {
      tempErrors.name = "El nombre debe tener entre 2 y 80 caracteres";
    }

    if (!email.trim()) {
      tempErrors.email = "El correo electrónico es requerido";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = "El correo electrónico no es válido";
    }

    if (!password) {
      tempErrors.password = "La contraseña es requerida";
    } else if (password.length < 8) {
      tempErrors.password = "La contraseña debe tener al menos 8 caracteres";
    }

    if (!confirmPassword) {
      tempErrors.confirmPassword = "Debes confirmar tu contraseña";
    } else if (password !== confirmPassword) {
      tempErrors.confirmPassword = "Las contraseñas no coinciden";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    try {
      await register(name, email, password);
      showToast("¡Registro exitoso! Por favor inicia sesión.", "success");
    } catch (err: any) {
      // API error code 409 (Email already exists) or 400 validation error
      setSubmitError(err.message || "Error al crear la cuenta. Por favor intenta de nuevo.");
      showToast(err.message || "Error en el registro", "error");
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
            <h2 className="text-xl font-bold text-slate-100">Crea tu cuenta</h2>
            <p className="mt-1.5 text-xs text-slate-400">
              Registra tus boletas, rifas y sorteos en un solo lugar
            </p>
          </div>

          {submitError && (
            <div className="mb-5 p-3.5 bg-rose-950/40 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-medium">
              {submitError}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <Input
              label="Nombre completo"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors({ ...errors, name: undefined });
              }}
              error={errors.name}
              leftIcon={<User className="w-4 h-4" />}
              placeholder="Juan Pérez"
              disabled={loading}
            />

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
              placeholder="Mínimo 8 caracteres"
              disabled={loading}
            />

            <Input
              label="Confirmar contraseña"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: undefined });
              }}
              error={errors.confirmPassword}
              leftIcon={<Lock className="w-4 h-4" />}
              placeholder="Repite tu contraseña"
              disabled={loading}
            />

            <div>
              <Button
                type="submit"
                className="w-full"
                loading={loading}
              >
                Registrarse
              </Button>
            </div>
          </form>

          <div className="mt-6 text-center text-xs text-slate-400">
            ¿Ya tienes una cuenta?{" "}
            <Link href="/login" className="font-semibold text-purple-400 hover:text-purple-300 transition-colors">
              Inicia sesión aquí
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
