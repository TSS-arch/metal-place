import React from "react";
import { UserPlus } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

const inputClass =
  "w-full h-12 rounded-lg border border-slate-300 px-4 outline-none focus:border-brand focus:ring-1 focus:ring-brand";

const Register = () => {
  const {
    register,
    handleSubmit,
    errors,
    isLoading,
    error,
    onRegisterSubmit,
    navigate,
  } = useAuth();

  return (
    <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 rounded-xl bg-brand flex items-center justify-center text-white">
          <UserPlus size={26} />
        </div>
        <h1 className="text-2xl font-semibold text-slate-800 mt-4">Create account</h1>
        <p className="text-slate-500 text-sm mt-1">Enter your details to get started</p>
      </div>

      {error && (
        <div className="mb-5 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-2">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onRegisterSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Full name
          </label>
          <input
            type="text"
            placeholder="Your name"
            className={inputClass}
            {...register("name", { required: "Name is required" })}
          />
          {errors.name && (
            <p className="text-red-500 text-xs mt-1.5">{errors.name.message}</p>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Email
            </label>
            <input
              type="email"
              placeholder="name@company.com"
              className={inputClass}
              {...register("email", { required: "Email is required" })}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1.5">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Phone number
            </label>
            <input
              type="text"
              placeholder="9999999999"
              className={inputClass}
              {...register("phone", { required: "Phone number is required" })}
            />
            {errors.phone && (
              <p className="text-red-500 text-xs mt-1.5">{errors.phone.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Center name <span className="text-slate-400">(optional)</span>
          </label>
          <input
            type="text"
            placeholder="Your center name"
            className={inputClass}
            {...register("centerName")}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Password
          </label>
          <input
            type="password"
            placeholder="••••••••"
            className={inputClass}
            {...register("password", {
              required: "Password is required",
              minLength: { value: 6, message: "At least 6 characters" },
            })}
          />
          {errors.password && (
            <p className="text-red-500 text-xs mt-1.5">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Profile picture <span className="text-slate-400">(optional)</span>
          </label>
          <input
            type="file"
            accept="image/*"
            className="w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
            {...register("picture")}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-12 rounded-lg bg-brand hover:bg-brand-dark text-white font-medium transition disabled:opacity-60"
        >
          {isLoading ? "Creating..." : "Create account"}
        </button>
      </form>

      <p className="text-center text-sm text-slate-500 mt-6">
        Already have an account?{" "}
        <span
          onClick={() => navigate("/")}
          className="text-brand font-medium cursor-pointer hover:underline"
        >
          Sign in
        </span>
      </p>
    </div>
  );
};

export default Register;
