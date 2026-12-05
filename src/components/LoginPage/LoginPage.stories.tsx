import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoginPage } from "./LoginPage";
import kstLogo from "../../assets/kst-logo.svg";
import googleLogo from "../../assets/google.svg";

const meta: Meta<typeof LoginPage> = {
  title: "Plantillas/LoginPage",
  component: LoginPage,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof LoginPage>;

/** Demo: usuario "admin" y contraseña "admin" */
function Demo() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [ok, setOk] = useState(false);

  if (ok) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-neutral-300">
        ✅ Sesión iniciada
      </div>
    );
  }

  return (
    <LoginPage
      logo={<img src={kstLogo} alt="KST-DEVs" className="h-full w-full object-contain" />}
      loading={loading}
      error={error}
      onForgotPassword={() => console.log("Recuperar contraseña")}
      googleIcon={<img src={googleLogo} alt="" className="h-5 w-5" />}
      onGoogleLogin={() => console.log("Login con Google")}
      onSubmit={({ user, password }) => {
        setError(undefined);
        setLoading(true);
        setTimeout(() => {
          setLoading(false);
          if (user === "admin" && password === "admin") setOk(true);
          else setError("Usuario o contraseña incorrectos");
        }, 1000);
      }}
    />
  );
}

export const Default: Story = { render: () => <Demo /> };
export const ConError: Story = {
  args: {
    logo: <img src={kstLogo} alt="KST-DEVs" className="h-full w-full object-contain" />,
    error: "Usuario o contraseña incorrectos",
    onSubmit: () => {},
  },
};
