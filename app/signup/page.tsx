import AuthForm from "@/components/AuthForm";

export default function SignupPage() {
    return (
        <main className="min-h-screen bg-gray-50 p-6 flex justify-center items-center">
            <div className="w-full max-w-sm bg-white rounded-xl p-8 text-black">
                <h1 className="text-2xl font-bold mb-1">Create an account</h1>
                <p className="text-gray-600 mb-6">Keep every job application in one place.</p>
                <AuthForm mode="signup" />
            </div>
        </main>
    );
}
