'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { User, LogOut, ChevronDown, Calendar } from 'lucide-react';

interface NavbarProps {
    onLoginClick?: () => void;
    onBookClick?: () => void;
}

interface UserData {
    id: number;
    email: string;
    name: string;
}

export default function Navbar({ onLoginClick, onBookClick }: NavbarProps = {}) {
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState<UserData | null>(null);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Check for logged-in user on mount
    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            try {
                setUser(JSON.parse(userData));
            } catch (e) {
                console.error('Failed to parse user data');
            }
        }
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };

        if (showDropdown) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showDropdown]);

    // Don't show navbar on auth pages
    const isAuthPage = pathname === '/login' || pathname === '/signup';
    const isLandingPage = pathname === '/';

    const handleLoginClick = () => {
        if (onLoginClick) {
            onLoginClick();
        } else {
            router.push('/login');
        }
    };

    const handleBookClick = () => {
        if (onBookClick) {
            onBookClick();
        } else {
            router.push('/booking/date');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setShowDropdown(false);
        router.push('/');
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-[var(--card-border)]">
            <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center hover:opacity-80 transition-opacity">
                    <Image
                        src="/diro logo.png"
                        alt="DIRO Pilates"
                        width={100}
                        height={40}
                        className="h-10 w-auto"
                        priority
                    />
                    <h2 className="text-3xl md:text-4xl ml-3 font-bold text-[var(--foreground)]">
                        DIRO
                    </h2>
                </Link>

                {/* Navigation Links */}
                <div className="flex items-center gap-3">
                    {user ? (
                        <>
                            <button
                                onClick={handleBookClick}
                                className="px-5 py-2 bg-[var(--primary)] text-white rounded-full font-medium hover:bg-[var(--primary-dark)] transition-all duration-200 text-sm"
                            >
                                Book Now
                            </button>

                            {/* Profile Dropdown */}
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    onClick={() => setShowDropdown(!showDropdown)}
                                    className="w-9 h-9 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-sm font-semibold hover:scale-105 transition-transform"
                                >
                                    {user.name.charAt(0).toUpperCase()}
                                </button>

                                {/* Dropdown Menu */}
                                {showDropdown && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-slide-up">
                                        <div className="p-4 border-b border-gray-100">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-gray-900 truncate text-sm">{user.name}</p>
                                                    <p className="text-sm text-gray-500 truncate text-xs">{user.email}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-2">
                                            <Link
                                                href="/bookings"
                                                onClick={() => setShowDropdown(false)}
                                                className="w-full flex items-center gap-3 px-4 py-1 text-left hover:bg-gray-50 rounded-lg text-sm transition-colors text-gray-700"
                                            >
                                                <Calendar className="w-4 h-4" />
                                                <span className="font-medium text-sm">My Bookings</span>
                                            </Link>
                                            <button
                                                onClick={handleLogout}
                                                className="w-full flex items-center gap-3 px-4 py-1 text-left hover:bg-gray-50 rounded-lg text-sm transition-colors text-gray-700"
                                            >
                                                <LogOut className="w-4 h-4" />
                                                <span className="font-medium text-sm">Log out</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        // Logged out state 
                        isLandingPage ? (
                            <>
                                <button
                                    onClick={handleLoginClick}
                                    className="px-5 py-2 border-2 border-[var(--primary)] text-[var(--primary)] rounded-full font-medium hover:bg-[var(--primary)] hover:text-white transition-all duration-200 text-sm"
                                >
                                    Login
                                </button>
                                <button
                                    onClick={handleBookClick}
                                    className="px-5 py-2 bg-[var(--primary)] border-[var(--primary)] text-white rounded-full font-medium hover:bg-[var(--primary-dark)] transition-all duration-200 text-sm"
                                >
                                    Book Now
                                </button>
                            </>
                        ) : !isAuthPage && (
                            <>
                                <Link
                                    href="/"
                                    className="text-[var(--foreground)] font-medium hover:text-[var(--primary)] transition-colors px-4 py-2 text-sm"
                                >
                                    Home
                                </Link>
                                <button
                                    onClick={handleLoginClick}
                                    className="px-5 py-2 border-2 border-[var(--primary)] text-[var(--primary)] rounded-full font-medium hover:bg-[var(--primary)] hover:text-white transition-all duration-200 text-sm"
                                >
                                    Login
                                </button>
                                <button
                                    onClick={handleBookClick}
                                    className="px-5 py-2 bg-[var(--primary)] text-white rounded-full font-medium hover:bg-[var(--primary-dark)] transition-all duration-200 text-sm"
                                >
                                    Book Now
                                </button>
                            </>
                        )
                    )}
                </div>
            </div>
        </nav>
    );
}

