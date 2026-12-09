import { useState, type FormEvent } from "react";
import { Modal, ModalButton } from "../Modal/Modal";
import { TextField } from "../Form/Form";

export interface NewUser {
  name: string;
  email: string;
  password: string;
}

export interface CreateUserModalProps {
  open: boolean;
  onClose: () => void;
  /** Se llama con los datos válidos al confirmar */
  onCreate: (user: NewUser) => void;
}

const emailRe = /^[^\s@.]+(?:\.[^\s@.]+)*@[^\s@.]+(?:\.[^\s@.]+)+$/;
const MIN_PASSWORD = 8;

/*
  Modal con formulario para crear un usuario nuevo (HU-013).
  Campos: nombre, correo y contraseña, con validación y mensajes claros.
  Los errores se muestran al intentar crear, no mientras se escribe.
*/
export function CreateUserModal({ open, onClose, onCreate }: CreateUserModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);

  const errors = {
    name: name.trim() ? "" : "El nombre es obligatorio.",
    email: !email.trim() ? "El correo es obligatorio." : !emailRe.test(email) ? "Ingresa un correo válido." : "",
    password: !password
      ? "La contraseña es obligatoria."
      : password.length < MIN_PASSWORD
        ? `Usa al menos ${MIN_PASSWORD} caracteres.`
        : "",
  };
  const valid = !errors.name && !errors.email && !errors.password;

  const reset = () => {
    setName("");
    setEmail("");
    setPassword("");
    setTouched(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleCreate = () => {
    setTouched(true);
    if (!valid) return;
    onCreate({ name: name.trim(), email: email.trim(), password });
    reset();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    handleCreate();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Crear usuario"
      footer={
        <>
          <ModalButton autoFocus onClick={handleClose}>
            Cancelar
          </ModalButton>
          <ModalButton tone="primary" onClick={handleCreate}>
            Crear usuario
          </ModalButton>
        </>
      }
    >
      <form className="space-y-4" onSubmit={submit} noValidate>
        <TextField
          label="Nombre"
          placeholder="Nombre completo"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={touched ? errors.name : undefined}
          autoComplete="name"
        />
        <TextField
          label="Correo"
          type="email"
          placeholder="correo@ejemplo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={touched ? errors.email : undefined}
          autoComplete="email"
        />
        <TextField
          label="Contraseña"
          type="password"
          placeholder="Mínimo 8 caracteres"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={touched ? errors.password : undefined}
          hint={`Mínimo ${MIN_PASSWORD} caracteres.`}
          autoComplete="new-password"
        />
      </form>
    </Modal>
  );
}
