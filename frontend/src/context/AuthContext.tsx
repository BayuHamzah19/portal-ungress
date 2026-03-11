import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
    id: number;
    email: string;
    username?: string;
    name: string;
    role: 'ADMIN' | 'DOSEN' | 'MAHASISWA' | 'PENGELOLA';
    nim?: string;
    nidn?: string;
    department_id?: string;
}

interface AuthContextType {
    user: User | null;
    login: (userData: User, token: string) => void;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const savedUser = localStorage.getItem('gu_user');
        const token = localStorage.getItem('gu_token');
        if (savedUser && token && savedUser !== 'undefined') {
            try {
                setUser(JSON.parse(savedUser));
                setIsAuthenticated(true);
            } catch (e) {
                console.error('Failed to parse user data:', e);
                localStorage.removeItem('gu_user');
                localStorage.removeItem('gu_token');
            }
        }
    }, []);

    const login = (userData: User, token: string) => {
        localStorage.setItem('gu_token', token);
        localStorage.setItem('gu_user', JSON.stringify(userData));
        setUser(userData);
        setIsAuthenticated(true);
    };

    const logout = () => {
        localStorage.removeItem('gu_token');
        localStorage.removeItem('gu_user');
        setUser(null);
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
