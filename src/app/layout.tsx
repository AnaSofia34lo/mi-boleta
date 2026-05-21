import type { Metadata, Viewport } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mi Boleta - Organiza tus sorteos y juegos de azar",
  description: "Registra, controla y haz seguimiento interactivo de tus loterías, rifas, sorteos y boletas. ¡No dejes que se te olvide cobrar tus premios!",
  keywords: ["lotería", "rifa", "sorteo", "boleta", "juegos de azar", "dashboard", "calendario"],
  authors: [{ name: "Mi Boleta Team" }],
};

export const viewport: Viewport = {
  themeColor: "#0b0f19",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className="antialiased min-h-screen">
        <AuthProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
