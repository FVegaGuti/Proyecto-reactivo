import React, { useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";
import { auth } from "./firebase"; // ajusta la ruta si es necesario
import "./Login.css";

const Login: React.FC = () => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      // Mantener la sesión (localStorage)
      await setPersistence(auth, browserLocalPersistence);

      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      }

      // aquí puedes redirigir con react-router, por ejemplo: navigate('/dashboard')
    } catch (err: any) {
      // Mapeo simple de errores comunes
      const code = err?.code as string | undefined;
      switch (code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
          setErrorMsg("Credenciales inválidas.");
          break;
        case "auth/invalid-email":
          setErrorMsg("Correo inválido.");
          break;
        case "auth/weak-password":
          setErrorMsg("La contraseña es muy débil (mín. 6 caracteres).");
          break;
        case "auth/email-already-in-use":
          setErrorMsg("El correo ya está registrado.");
          break;
        default:
          setErrorMsg("Ocurrió un error. Intenta nuevamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">
          {mode === "login" ? "Iniciar Sesión" : "Crear Cuenta"}
        </h2>

        <form className="login-form" onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="email">Correo electrónico</label>
            <input
              type="email"
              id="email"
              placeholder="ejemplo@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={6}
            />
          </div>

          {errorMsg && <p className="error-text">{errorMsg}</p>}

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? "Procesando..." : mode === "login" ? "Entrar" : "Registrarme"}
          </button>
        </form>

        <p className="switch-mode">
          {mode === "login" ? "¿No tienes cuenta?" : "¿Ya tienes cuenta?"}{" "}
          <button
            className="link-button"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login" ? "Crear una" : "Inicia sesión"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
