import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GitHubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcrypt";

// Modificamos el simulador para que guarde la hora exacta del bloqueo
export const usersDB = [
  {
    id: "1",
    name: "Usuario Demo",
    email: "test@demo.com",
    passwordHash: "$2b$10$eEubE25f8yZc3rK7L9B8hOa486GkEwB6WbCDeEgFgHiJkLmNoPqRs", // password123
    loginAttempts: 0,
    isLocked: false,
    lockUntil: 0, // Guarda el timestamp (ms) hasta cuándo estará bloqueado
  }
];

const MAX_ATTEMPTS = 3;
const LOCK_TIME = 10 * 1000; // 10 segundos en milisegundos
export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_ID ?? "",
      clientSecret: process.env.GITHUB_SECRET ?? "",
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Contraseña", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Faltan credenciales");
        }

        const user = usersDB.find(u => u.email === credentials.email);

        if (!user) {
          throw new Error("Usuario no encontrado");
        }

        const currentTime = Date.now();

        // ⏱️ VERIFICACIÓN DEL TIEMPO: ¿Ya pasó el tiempo de castigo?
if (user.isLocked && currentTime < user.lockUntil) {
  const secondsLeft = Math.ceil((user.lockUntil - currentTime) / 1000);
  throw new Error(`Cuenta bloqueada. Intenta de nuevo en ${secondsLeft} segundos.`);
}        
        // Si el tiempo de bloqueo ya expiró, liberamos la cuenta automáticamente
        if (user.isLocked && currentTime >= user.lockUntil) {
          user.isLocked = false;
          user.loginAttempts = 0;
        }

        const isValidPassword = await bcrypt.compare(credentials.password, user.passwordHash);

        if (!isValidPassword) {
          user.loginAttempts += 1;
          
          if (user.loginAttempts >= MAX_ATTEMPTS) {
            user.isLocked = true;
            user.lockUntil = currentTime + LOCK_TIME; // Bloqueado desde ahora + 5 mins
            throw new Error("Demasiados intentos fallidos. Cuenta bloqueada por 10 segundos.");
          }
          
          throw new Error(`Contraseña incorrecta. Intentos restantes: ${MAX_ATTEMPTS - user.loginAttempts}`);
        }

        // Si se loguea bien, limpiamos todo el historial de errores
        user.loginAttempts = 0;
        user.isLocked = false;
        user.lockUntil = 0;

        return { id: user.id, name: user.name, email: user.email };
      }
    })
  ],
  pages: {
    signIn: "/signIn",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };