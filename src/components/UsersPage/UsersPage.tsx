import { useRef, useState } from "react";
import { DataTablePage, ActionButton, type DataColumn } from "../DataTablePage";
import { ConfirmDialog, Modal, ModalButton } from "../Modal";
import { SelectField, TextField } from "../Form";
import { StatusBadge } from "../Badge";
import { Icon } from "../../icons";
import { useToastOptional } from "../Toast";

export interface UserRow {
  id: string;
  name: string;
  email: string;
  /** "active" por defecto */
  status?: "active" | "blocked";
}

export interface UserDraft {
  name: string;
  email: string;
  password: string;
}

export interface UserUpdate {
  name: string;
  email: string;
  status: "active" | "blocked";
  /** Si se llena, cambia la contraseña */
  password?: string;
}

export interface UsersPageProps {
  users: UserRow[];
  onCreate: (user: UserDraft) => void;
  onUpdate: (id: string, user: UserUpdate) => void;
  onDelete: (id: string) => void;
  /** Si se pasa, el toast de borrado ofrece "Deshacer" */
  onRestore?: (user: UserRow) => void;
}

const emailRe = /^[^\s@.]+(?:\.[^\s@.]+)*@[^\s@.]+(?:\.[^\s@.]+)+$/;
const MIN_PASSWORD = 8;

function validateEmail(email: string) {
  if (!email.trim()) return "El correo es obligatorio.";
  if (!emailRe.test(email)) return "Ingresa un correo válido.";
  return "";
}

function validatePassword(password: string, required: boolean) {
  if (!password) return required ? "La contraseña es obligatoria." : "";
  if (password.length < MIN_PASSWORD) return `Usa al menos ${MIN_PASSWORD} caracteres.`;
  return "";
}

/*
  Pantalla Usuarios (HU-014).
  - Lista con búsqueda
  - Crear, editar usuario y cambiar contraseña
  - Eliminar con confirmación y Deshacer
*/
export function UsersPage({ users, onCreate, onUpdate, onDelete, onRestore }: UsersPageProps) {
  const toast = useToastOptional();
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [pendingDelete, setPendingDelete] = useState<UserRow | null>(null);
  const deletedRef = useRef<UserRow | null>(null);

  const [draft, setDraft] = useState({ name: "", email: "", password: "" });
  const [touched, setTouched] = useState(false);

  const [editDraft, setEditDraft] = useState({ name: "", email: "", password: "", status: "active" as "active" | "blocked" });
  const [editTouched, setEditTouched] = useState(false);

  const createErrors = {
    name: draft.name.trim() ? "" : "El nombre es obligatorio.",
    email: validateEmail(draft.email),
    password: validatePassword(draft.password, true),
  };
  const createValid = !createErrors.name && !createErrors.email && !createErrors.password;

  const editErrors = {
    name: editDraft.name.trim() ? "" : "El nombre es obligatorio.",
    email: validateEmail(editDraft.email),
    password: validatePassword(editDraft.password, false),
  };
  const editValid = !editErrors.name && !editErrors.email && !editErrors.password;

  const openCreate = () => {
    setDraft({ name: "", email: "", password: "" });
    setTouched(false);
    setCreateOpen(true);
  };

  const closeCreate = () => {
    setCreateOpen(false);
    setTouched(false);
  };

  const submitCreate = () => {
    setTouched(true);
    if (!createValid) return;
    onCreate({ name: draft.name.trim(), email: draft.email.trim(), password: draft.password });
    setCreateOpen(false);
    setTouched(false);
    toast?.({ type: "success", title: "Usuario creado", text: `${draft.name.trim()} fue registrado.` });
  };

  const openEdit = (user: UserRow) => {
    setEditing(user);
    setEditDraft({ name: user.name, email: user.email, password: "", status: user.status ?? "active" });
    setEditTouched(false);
  };

  const closeEdit = () => {
    setEditing(null);
    setEditTouched(false);
  };

  const submitEdit = () => {
    if (!editing) return;
    setEditTouched(true);
    if (!editValid) return;
    onUpdate(editing.id, {
      name: editDraft.name.trim(),
      email: editDraft.email.trim(),
      status: editDraft.status,
      password: editDraft.password || undefined,
    });
    toast?.({ type: "success", title: "Cambios guardados", text: "La información del usuario se actualizó." });
    closeEdit();
  };

  const askDelete = (user: UserRow) => setPendingDelete(user);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const user = pendingDelete;
    deletedRef.current = user;
    onDelete(user.id);
    setPendingDelete(null);
    toast?.({
      type: "info",
      title: "Usuario eliminado",
      text: `${user.name} fue eliminado.`,
      action:
        onRestore
          ? {
              label: "Deshacer",
              onClick: () => {
                if (deletedRef.current) onRestore(deletedRef.current);
              },
            }
          : undefined,
    });
  };

  const columns: DataColumn<UserRow>[] = [
    { key: "name", header: "Nombre", render: (r) => r.name, sortValue: (r) => r.name },
    { key: "email", header: "Correo", render: (r) => r.email, sortValue: (r) => r.email },
    {
      key: "status",
      header: "Estado",
      render: (r) =>
        (r.status ?? "active") === "blocked" ? (
          <StatusBadge tone="danger">Bloqueado</StatusBadge>
        ) : (
          <StatusBadge tone="success">Activo</StatusBadge>
        ),
      sortValue: (r) => ((r.status ?? "active") === "blocked" ? "bloqueado" : "activo"),
    },
    {
      key: "acciones",
      header: "Acciones",
      align: "center",
      render: (r) => (
        <div className="flex justify-center gap-2">
          <ActionButton label="Editar" onClick={() => openEdit(r)}>
            <Icon name="edit" size={18} />
          </ActionButton>
          <ActionButton label="Eliminar" danger onClick={() => askDelete(r)}>
            <Icon name="trash" size={18} />
          </ActionButton>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <DataTablePage
        rows={users}
        columns={columns}
        getRowId={(r) => r.id}
        searchText={(r) => `${r.name} ${r.email} ${r.status ?? "active"}`}
        searchPlaceholder="Buscar usuario…"
        exportFileName="usuarios"
        emptyTitle="Aún no hay usuarios"
        emptyText="Crea el primero para darle acceso al sistema."
        emptyAction={
          <button
            type="button"
            onClick={openCreate}
            className="text-sm font-semibold text-red-500 hover:text-red-400"
          >
            Crear usuario
          </button>
        }
        toolbarActions={
          <button
            type="button"
            onClick={openCreate}
            className="flex h-11 items-center gap-2 rounded-lg bg-red-700 px-5 text-sm font-semibold text-white hover:bg-red-600"
          >
            <Icon name="plus" size={17} />
            Nuevo usuario
          </button>
        }
      />

      <Modal
        open={createOpen}
        onClose={closeCreate}
        title="Crear usuario"
        footer={
          <>
            <ModalButton autoFocus onClick={closeCreate}>
              Cancelar
            </ModalButton>
            <ModalButton tone="primary" onClick={submitCreate}>
              Crear usuario
            </ModalButton>
          </>
        }
      >
        <form
          className="space-y-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submitCreate();
          }}
        >
          <TextField
            label="Nombre"
            placeholder="Nombre completo"
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
            error={touched ? createErrors.name : undefined}
            autoComplete="name"
          />
          <TextField
            label="Correo"
            type="email"
            placeholder="correo@ejemplo.com"
            value={draft.email}
            onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
            error={touched ? createErrors.email : undefined}
            autoComplete="email"
          />
          <TextField
            label="Contraseña"
            type="password"
            placeholder="Mínimo 8 caracteres"
            value={draft.password}
            onChange={(e) => setDraft((d) => ({ ...d, password: e.target.value }))}
            error={touched ? createErrors.password : undefined}
            hint={`Mínimo ${MIN_PASSWORD} caracteres.`}
            autoComplete="new-password"
          />
        </form>
      </Modal>

      <Modal
        open={!!editing}
        onClose={closeEdit}
        title="Editar usuario"
        footer={
          <>
            <ModalButton onClick={closeEdit}>Cancelar</ModalButton>
            <ModalButton tone="primary" onClick={submitEdit}>
              Guardar
            </ModalButton>
          </>
        }
      >
        <form
          className="space-y-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submitEdit();
          }}
        >
          <TextField
            label="Nombre"
            value={editDraft.name}
            onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))}
            error={editTouched ? editErrors.name : undefined}
            autoComplete="name"
          />
          <TextField
            label="Correo"
            type="email"
            value={editDraft.email}
            onChange={(e) => setEditDraft((d) => ({ ...d, email: e.target.value }))}
            error={editTouched ? editErrors.email : undefined}
            autoComplete="email"
          />
          <SelectField
            label="Estado"
            value={editDraft.status}
            onChange={(v) => setEditDraft((d) => ({ ...d, status: v as "active" | "blocked" }))}
            options={[
              ["active", "Activo"],
              ["blocked", "Bloqueado"],
            ]}
          />
          <TextField
            label="Nueva contraseña"
            type="password"
            placeholder="Dejar en blanco para no cambiar"
            value={editDraft.password}
            onChange={(e) => setEditDraft((d) => ({ ...d, password: e.target.value }))}
            error={editTouched ? editErrors.password : undefined}
            hint={`Opcional. Mínimo ${MIN_PASSWORD} caracteres si la cambias.`}
            autoComplete="new-password"
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Eliminar usuario"
        message={pendingDelete ? `¿Eliminar a ${pendingDelete.name}? Podrás deshacerlo desde el aviso.` : undefined}
        confirmLabel="Eliminar"
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
