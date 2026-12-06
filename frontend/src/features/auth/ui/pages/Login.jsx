import React from "react";
import { LogIn } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

const Login = () => {
  const { register, handleSubmit, errors, isLoading, error, onLoginSubmit, navigate } =
    useAuth();

  return (
    <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 rounded-xl bg-brand flex items-center justify-center text-white">
          <LogIn size={26} />
        </div>
        <h1 className="text-2xl font-semibold text-slate-800 mt-4">Welcome back</h1>
        <p className="text-slate-500 text-sm mt-1">Sign in to your account</p>
      </div>

      {error && (
        <div className="mb-5 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-2">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onLoginSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Email address
          </label>
          <input
            type="email"
            placeholder="name@company.com"
            className="w-full h-12 rounded-lg border border-slate-300 px-4 outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            {...register("email", { required: "Email is required" })}
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1.5">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Password
          </label>
          <input
            type="password"
            placeholder="••••••••"
            className="w-full h-12 rounded-lg border border-slate-300 px-4 outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            {...register("password", { required: "Password is required" })}
          />
          {errors.password && (
            <p className="text-red-500 text-xs mt-1.5">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-12 rounded-lg bg-brand hover:bg-brand-dark text-white font-medium transition disabled:opacity-60"
        >
          {isLoading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="text-center text-sm text-slate-500 mt-6">
        Don&apos;t have an account?{" "}
        <span
          onClick={() => navigate("/register")}
          className="text-brand font-medium cursor-pointer hover:underline"
        >
          Register
        </span>
      </p>
    </div>
  );
};

export default Login;
