'use client';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

const CredentialsSignUpForm = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        // Validate passwords match
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            setIsLoading(false);
            return;
        }

        try {
            // Register user
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    password,
                    name: name || undefined,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                if (data.details) {
                    // Handle Zod validation errors
                    const errorMessages = Object.values(data.details).flat().join(", ");
                    setError(errorMessages);
                } else {
                    setError(data.error || "An error occurred while creating the account");
                }
                return;
            }

            // If email verification is required, redirect to verify page
            if (data.requiresVerification) {
                router.push(`/verify?email=${encodeURIComponent(email)}`);
                return;
            }

            // Auto login after successful registration (only if verification not required)
            const signInResult = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (signInResult?.error) {
                setError("The account was created successfully, but an error occurred while logging in");
            } else if (signInResult?.ok) {
                router.push("/");
                router.refresh();
            }
        } catch (err) {
            setError("An error occurred while creating the account");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="space-y-6">
                {error && (
                    <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 rounded-md">
                        {error}
                    </div>
                )}
                <div className="space-y-4">
                    <Label htmlFor="name">Name (optional)</Label>
                    <Input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={isLoading}
                        placeholder="Enter your name"
                    />
                </div>
                <div className="space-y-4">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isLoading}
                        placeholder="example@example.com"
                    />
                </div>
                <div className="space-y-4">
                    <Label htmlFor="password">Password</Label>
                    <Input
                        id="password"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={isLoading}
                        placeholder="8 characters minimum"
                    />
                </div>
                <div className="space-y-4">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                        id="confirmPassword"
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={isLoading}
                        placeholder="Re-enter your password"
                    />
                </div>
                <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading ? "Creating account..." : "Create account"}
                </Button>
            </div>
        </form>
    );
};

export default CredentialsSignUpForm;

