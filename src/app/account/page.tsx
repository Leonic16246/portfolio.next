'use client'
import Card from '@/components/card/card'

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { User, isAuthApiError, isAuthSessionMissingError } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import Button from '@/components/button/button'
import { isAdmin } from '@/lib/auth/is-admin'

// getUser error codes meaning the account or session itself is no longer valid
const invalidSessionCodes = new Set(['user_not_found', 'session_not_found', 'user_banned', 'bad_jwt']);

// Waits before each retry of a failed admin check; once they run out the failure is logged
const ADMIN_CHECK_RETRY_DELAYS_MS = [1000, 4000];

export default function Account() {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);
    // Tagged with the user it was checked for, so a stale result never applies to a different account
    const [adminCheck, setAdminCheck] = useState<{ userId: string; isAdmin: boolean } | null>(null);
    const router = useRouter();

    useEffect(() => {
        const supabase = createClient();
        let cancelled = false;
        // Set by the listener below. getUser can resolve after a sign-out with the user it fetched
        // beforehand, and that stale result must not bring the account back on screen.
        let sessionCleared = false;

        const getUser = async () => {
            const { data, error } = await supabase.auth.getUser();
            if (cancelled) return;
            if (data?.user) {
                if (!sessionCleared) setUser(data.user);
            } else if (isAuthApiError(error) && error.code && invalidSessionCodes.has(error.code)) {
                // The account is no longer valid (deleted, banned or revoked). proxy.ts only checks the
                // token locally, so getUser is what catches these. Clearing the local session fires
                // SIGNED_OUT, and the listener below takes it to /login.
                await supabase.auth.signOut({ scope: 'local' });
            } else if (error && !isAuthSessionMissingError(error)) {
                // A network failure, rate limit, server error or any other unexpected error: keep any
                // session user from the listener, and offer a retry if there isn't one rather than a blank page
                setLoadFailed(true);
            }
            setIsLoading(false);
        };

        // Get initial user
        getUser();

        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                sessionCleared = !session?.user;
                if (session?.user) {
                    setUser(session.user);
                } else {
                    setUser(null);
                    if (event === 'SIGNED_OUT') {
                        router.push('/login');
                    }
                }
                setIsLoading(false);
            }
        );

        // Cleanup subscription on unmount
        return () => {
            cancelled = true;
            subscription?.unsubscribe();
        };
    }, [router]);

    // Re-checked whenever the signed-in user changes. Kept out of the auth listener,
    // since awaiting Supabase calls inside onAuthStateChange can deadlock.
    const userId = user?.id;
    useEffect(() => {
        if (!userId) return;
        const supabase = createClient();
        let cancelled = false;
        let retryTimer: ReturnType<typeof setTimeout> | undefined;

        // A failed check stores nothing, so it is never mistaken for "not an admin"; it is retried instead
        const check = async (attempt: number) => {
            try {
                const result = await isAdmin(supabase);
                if (!cancelled) setAdminCheck({ userId, isAdmin: result });
            } catch (error) {
                if (cancelled) return;
                const delay = ADMIN_CHECK_RETRY_DELAYS_MS[attempt];
                if (delay === undefined) {
                    console.error('Admin check failed:', error);
                    return;
                }
                retryTimer = setTimeout(() => check(attempt + 1), delay);
            }
        };
        check(0);

        return () => {
            cancelled = true;
            clearTimeout(retryTimer);
        };
    }, [userId]);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            const supabase = createClient();

            // signOut reports failure by returning an error, not by throwing
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
            // The auth state listener will handle the redirect
        } catch (error) {
            console.error('Error logging out:', error);
            alert('Failed to log out, please try again!');
            setIsLoggingOut(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen p-8 flex items-center justify-center">
                <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
                    <span className="font-geist-mono text-sm uppercase text-white/70">
                        Loading
                    </span>
                </div>
            </div>
        );
    }

    if (!user && loadFailed) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <p className="font-geist-mono text-xs uppercase text-white/30">Couldn&apos;t load your account</p>
                    <p className="text-sm text-white/40">Check your connection and try again.</p>
                    <Button onClick={() => window.location.reload()} className="mt-2">
                        Try again
                    </Button>
                </div>
            </div>
        );
    }

    // Unauthenticated users are redirected by proxy.ts before reaching this page;
    // this only guards the brief window after signing out, before the redirect lands.
    if (!user) {
        return null;
    }

    return (
        <div className="min-h-screen py-8">

            <div className="flex flex-col items-center gap-8 content-width"> {/* gap between cards */}

                {/* Header card */}
                <Card>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                        {/* Left: text content */}
                        <div className="flex flex-col">
                            <p className="text-5xl md:text-7xl font-light text-white/80">My</p>
                            <h1 className="text-5xl md:text-7xl font-bold text-white/90">Account</h1>
                            <h2 className="mt-4 font-geist-mono text-base md:text-lg uppercase text-white/70 break-all">
                                {user.email}
                            </h2>
                            <h3 className="mt-4 text-lg md:text-xl text-white/80">
                                Manage your account settings and preferences.
                            </h3>
                        </div>

                        {/* Right: avatar */}
                        <div className="md:mr-12 shrink-0">
                            <div className="w-32 h-32 rounded-full border border-white/10 bg-neutral-950 flex items-center justify-center transition hover:border-white/20">
                                <span className="text-5xl font-bold text-white/90">
                                    {user.email?.charAt(0).toUpperCase()}
                                </span>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Account details card */}
                <Card>
                    <h2 className="text-4xl md:text-6xl font-bold text-white/90">Details</h2>

                    <div className="mt-8 flex flex-col gap-6">
                        {/* Email */}
                        <div className="rounded-lg border border-white/10 bg-neutral-950 px-5 py-5 transition hover:border-white/20">
                            <span className="font-geist-mono text-sm uppercase text-white/70">
                                Email Address
                            </span>
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                <span className="text-lg md:text-xl text-white/90 break-all">{user.email}</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-white/60" />
                                    <span className="font-geist-mono text-sm uppercase text-white/70">
                                        Verified
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* User ID */}
                        <div className="rounded-lg border border-white/10 bg-neutral-950 px-5 py-5 transition hover:border-white/20">
                            <span className="font-geist-mono text-sm uppercase text-white/70">
                                User ID
                            </span>
                            <p className="mt-3 font-geist-mono text-base text-white/80 break-all">{user.id}</p>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
                        {/* Log Out comes first so it stays put when Admin Dashboard appears */}
                        <Button
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                        >
                            {isLoggingOut ? (
                                <span className="inline-flex items-center justify-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
                                    Logging out...
                                </span>
                            ) : (
                                'Log Out'
                            )}
                        </Button>
                        {/* Only a result checked for this user counts, so a previous account's check never shows it */}
                        {adminCheck?.userId === user.id && adminCheck.isAdmin && (
                            <Button href="/admin">
                                Admin Dashboard
                            </Button>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}
