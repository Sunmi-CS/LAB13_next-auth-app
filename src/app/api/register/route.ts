import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { usersDB } from "../auth/[...nextauth]/route";

export async function POST(request: Request) {
    try {
        const { name, email, password } = await request.json();

        if (!name || !email || !password) {
            return NextResponse.json({ message: "Datos incompletos" }, { status: 400 });
        }

        const userExists = usersDB.find(u => u.email === email);
        if (userExists) {
            return NextResponse.json({ message: "El usuario ya existe" }, { status: 400 });
        }

        // Cifrado seguro de la contraseña requerida
        const hashedPassword = await bcrypt.hash(password, 10);

        // Registro del nuevo usuario (Estructura corregida)
        usersDB.push({
            id: (usersDB.length + 1).toString(),
            name,
            email,
            passwordHash: hashedPassword,
            loginAttempts: 0,
            isLocked: false,
            lockUntil: 0 // ✨ Agregamos esto para cumplir con la nueva estructura de la DB simulada
        });

        return NextResponse.json({ message: "Usuario creado exitosamente" }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
    }
}