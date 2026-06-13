'use client';

import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FaGoogle, FaGithub } from "react-icons/fa";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleCredentialsSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const result = await signIn('credentials', {
            email,
            password,
            redirect: false,
        });

        if (result?.error) {
            setError(result.error);
        } else {
            router.push('/dashboard');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="bg-white p-8 rounded-lg shadow-md w-96">
                <h1 className="text-2xl text-gray-800 font-bold mb-6 text-center">Sign In</h1>
                
                {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}

                {/* Formulario de Credenciales */}
                <form onSubmit={handleCredentialsSignIn} className="space-y-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input 
                            type="email" 
                            className="w-full border rounded p-2 mt-1 text-black" 
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        <input 
                            type="password" 
                            className="w-full border rounded p-2 mt-1 text-black" 
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition font-medium">
                        Ingresar con correo
                    </button>
                </form>

                <div className="relative flex py-2 items-center text-gray-400 my-4">
                    <div className="flex-grow border-t border-gray-300"></div>
                    <span className="flex-shrink mx-4 text-sm">O continuar con</span>
                    <div className="flex-grow border-t border-gray-300"></div>
                </div>

                {/* Proveedores OAuth */}
                <div className="space-y-2">
                    <button
                        onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
                        className="w-full bg-gray-500 text-white py-2 px-4 rounded hover:bg-black transition flex items-center justify-center gap-2"
                    >
                        <FaGoogle /> Google
                    </button>

                    <button
                        onClick={() => signIn('github', { callbackUrl: '/dashboard' })}
                        className="w-full bg-gray-800 text-white py-2 px-4 rounded hover:bg-black transition flex items-center justify-center gap-2"
                    >
                        <FaGithub /> GitHub
                    </button>
                </div>

                <p className="text-sm text-center text-gray-600 mt-6">
                    ¿No tienes cuenta? <a href="/register" className="text-blue-600 hover:underline">Regístrate</a>
                </p>
            </div>
        </div>
    );
}