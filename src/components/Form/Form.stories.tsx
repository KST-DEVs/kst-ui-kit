import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SelectField, TextField } from "./Form";

/*
  Formularios (HU-008)
  ────────────────────
  TextField y SelectField con etiqueta, texto de ayuda y mensaje de error.
  La contraseña tiene botón para mostrar u ocultar.
*/

function Demo() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("correo-sin-arroba");
  const [rol, setRol] = useState("");
  const [tried, setTried] = useState(false);

  return (
    <div className="min-h-screen bg-page p-8 text-neutral-100">
      <form
        className="mx-auto max-w-xl space-y-5 rounded-2xl border border-neutral-800 bg-neutral-950 p-6"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
        }}
      >
        <h1 className="text-lg font-semibold">Nuevo registro</h1>
        <TextField label="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} hint="Como aparecerá en el sistema" error={tried && !nombre.trim() ? "Escribe el nombre" : undefined} />
        <TextField label="Correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} error={!/^\S+@\S+\.\S+$/.test(correo) ? "Correo no válido" : undefined} />
        <TextField label="Contraseña" type="password" defaultValue="secreta123" hint="Mínimo 8 caracteres" />
        <SelectField
          label="Área"
          value={rol}
          onChange={setRol}
          placeholder="Elige un área"
          options={[
            ["ventas", "Ventas"],
            ["almacen", "Almacén"],
            ["administracion", "Administración"],
          ]}
          error={tried && !rol ? "Elige un área" : undefined}
        />
        <button type="submit" className="h-11 rounded-lg bg-red-700 px-5 text-sm font-semibold text-white hover:bg-red-600">
          Guardar
        </button>
      </form>
    </div>
  );
}

const meta: Meta = {
  title: "Componentes/Form",
  parameters: { layout: "fullscreen" },
};

export default meta;

export const Campos: StoryObj = { render: () => <Demo /> };
