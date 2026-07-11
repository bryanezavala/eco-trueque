"use server";

import { db } from "@/lib/db";
import { setSession } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

export async function loginAction(prevState: any, formData: FormData) {
  const email = formData.get("email")?.toString().trim();
  const password = formData.get("password")?.toString();
  const loginType = formData.get("loginType")?.toString() || "user";

  if (!email || !password) {
    return { error: "Todos los campos son obligatorios" };
  }

  let shouldRedirect = false;
  let targetUrl = "/";

  try {
    const result = await db.execute({
      sql: "SELECT * FROM user WHERE email = ? LIMIT 1",
      args: [email],
    });

    if (result.rows.length === 0) {
      return { error: "Correo o contraseña incorrectos" };
    }

    const user = result.rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password_hash as string);

    if (!passwordMatch) {
      return { error: "Correo o contraseña incorrectos" };
    }

    // Si es un intento de login administrativo pero el usuario no es admin
    if (loginType === "admin" && user.role !== "admin") {
      return { error: "Acceso denegado: esta cuenta no tiene permisos de administrador" };
    }

    await setSession({
      user_id: user.user_id as number,
      email: user.email as string,
      name: user.name as string,
      role: user.role as "user" | "admin",
    });

    shouldRedirect = true;
    targetUrl = user.role === "admin" ? "/admin" : "/";
  } catch (error) {
    console.error("Error en loginAction:", error);
    return { error: "Ocurrió un error inesperado. Inténtelo de nuevo." };
  }

  if (shouldRedirect) {
    redirect(targetUrl);
  }
}

export async function registerAction(prevState: any, formData: FormData) {
  const name = formData.get("name")?.toString().trim();
  const email = formData.get("email")?.toString().trim().toLowerCase();
  const password = formData.get("password")?.toString();
  const confirmPassword = formData.get("confirmPassword")?.toString();
  const role = (formData.get("role")?.toString() as "user" | "admin") || "user";

  if (!name || !email || !password || !confirmPassword) {
    return { error: "Todos los campos son obligatorios" };
  }

  if (password !== confirmPassword) {
    return { error: "Las contraseñas no coinciden" };
  }

  if (password.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres" };
  }

  let shouldRedirect = false;
  let targetUrl = "/";

  try {
    const checkEmail = await db.execute({
      sql: "SELECT user_id FROM user WHERE email = ? LIMIT 1",
      args: [email],
    });

    if (checkEmail.rows.length > 0) {
      return { error: "El correo ya está registrado" };
    }

    const password_hash = await bcrypt.hash(password, 10);

    const insertResult = await db.execute({
      sql: "INSERT INTO user (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      args: [name, email, password_hash, role],
    });

    const newUserId = Number(insertResult.lastInsertRowid);

    await setSession({
      user_id: newUserId,
      email,
      name,
      role,
    });

    shouldRedirect = true;
    targetUrl = role === "admin" ? "/admin" : "/";
  } catch (error) {
    console.error("Error en registerAction:", error);
    return { error: "Ocurrió un error al registrar el usuario." };
  }

  if (shouldRedirect) {
    redirect(targetUrl);
  }
}

export async function logoutAction() {
  const { destroySession } = await import("@/lib/auth");
  await destroySession();
  redirect("/login");
}
