import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { loginUser, registerUser } from "../state/auth/authAction";

// Shared logic for both the login and register forms.
export function useAuth() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((store) => store.auth);

  const onLoginSubmit = async (values) => {
    const res = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(res)) {
      navigate("/home");
    }
  };

  const onRegisterSubmit = async (values) => {
    // Build FormData so the optional picture can be included.
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("email", values.email);
    formData.append("password", values.password);
    formData.append("phone", values.phone || "");
    formData.append("centerName", values.centerName || "");
    if (values.picture && values.picture[0]) {
      formData.append("picture", values.picture[0]);
    }

    const res = await dispatch(registerUser(formData));
    if (registerUser.fulfilled.match(res)) {
      navigate("/home");
    }
  };

  return {
    register,
    handleSubmit,
    errors,
    isLoading,
    error,
    navigate,
    onLoginSubmit,
    onRegisterSubmit,
  };
}
