import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { register, reset } from "../features/auth/authSlice";
import { toast } from "react-toastify";
import Spinner from "../components/Spinner";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password2: "",
  });
  const { name, email, password, password2 } = formData;

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isError) {
      toast.error("error occoured! try again");
    }
    // Redirect when logged in
    if (isSuccess || user) {
      navigate("/main");
    }
    dispatch(reset());
  }, [dispatch, navigate, isError, isSuccess, user, message]);

  const onChange = (e) => {
    console.log("Field changed:", e.target.name, "=", e.target.value); // DEBUG
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = (e) => {
    e.preventDefault();

    console.log("=== FORM SUBMISSION ===");
    console.log("Form data:", formData);
    console.log("Name:", name);
    console.log("Email:", email);
    console.log("Password:", password);
    console.log("Password2:", password2);

    if (password !== password2) {
      toast.error("Passwords do not match");
    } else {
      const userData = {
        name,
        email,
        password,
      };

      console.log("=== SENDING TO REDUX ===");
      console.log("userData:", userData);
      console.log("userData stringified:", JSON.stringify(userData));

      dispatch(register(userData));
    }
  };

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <div className="home">
      <div className="container">
        <form onSubmit={onSubmit}>
          <h1>REGISTER</h1>
          <p>join us to generate passwords</p>

          <input
            className="input"
            type="text"
            id="name"
            name="name"
            value={name}
            onChange={onChange}
            placeholder="name"
            required
          />

          <input
            className="input"
            type="email"
            id="email"
            name="email"
            value={email}
            onChange={onChange}
            placeholder="email"
            required
          />

          <input
            className="input"
            type="password"
            id="password"
            name="password"
            value={password}
            onChange={onChange}
            placeholder="password"
            required
          />
          <input
            className="input"
            type="password"
            id="password2"
            name="password2"
            value={password2}
            onChange={onChange}
            placeholder=" re enter password"
            required
          />
          <button type="submit">Register</button>
          <small>
            already have account?
            <Link className="link" to={"/login"}>
              login
            </Link>
          </small>
        </form>
      </div>
    </div>
  );
};

export default Register;
