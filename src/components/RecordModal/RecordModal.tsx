import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { Modal, ModalButton } from "../Modal";
import { SelectField, TextField } from "../Form";
import { useToastOptional } from "../Toast";
import { Icon } from "../../icons";

export type RecordMode = "view" | "create" | "edit";

export type RecordFieldType =
  | "text"
  | "email"
  | "password"
  | "number"
  | "date"
  | "select"
  | "textarea";

export interface RecordField {
  /** Nombre de la clave dentro de los valores */
  name: string;
  label: string;
  type?: RecordFieldType;
  placeholder?: string;
  /** Texto de ayuda debajo del campo */
  hint?: string;
  required?: boolean;
  /** Opciones para type="select" */
  options?: [string, string][];
  /** Ocupa las dos columnas del formulario */
  fullWidth?: boolean;
  /** Solo se muestra en estos modos (por defecto, en todos) */
  modes?: RecordMode[];
  /** Validación propia: devuelve el mensaje de error o undefined */
  validate?: (value: string, values: Record<string, string>) => string | undefined;
}

export interface RecordModalProps {
  open: boolean;
  /** Ver = solo lectura · Crear/Editar = formulario */
  mode: RecordMode;
  fields: RecordField[];
  /** Valores iniciales (en Ver/Editar) */
  initialValues?: Record<string, string>;
  /** Título propio. Si no se pasa, se usa el de cada modo */
  title?: string;
  onClose: () => void;
  /** Se llama al guardar (solo en Crear/Editar) */
  onSave?: (values: Record<string, string>, mode: "create" | "edit") => void;
  /** Muestra el toast de éxito al guardar (default true) */
  toastOnSave?: boolean;
  /** Texto del botón guardar (default "Guardar") */
  saveLabel?: string;
}

const emailRe = /^[^\s@.]+(?:\.[^\s@.]+)*@[^\s@.]+(?:\.[^\s@.]+)+$/;

const titles: Record<RecordMode, string> = {
  view: "Ver registro",
  create: "Nuevo registro",
  edit: "Editar registro",
};

const textareaClass =
  "min-h-28 w-full rounded-lg border bg-neutral-900 px-4 py-3 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2";

/*
  ┌──────────────────────────────────────────┐
  │ Nuevo registro                       ✕   │
  ├──────────────────────────────────────────┤
  │ Nombre *            Correo *             │
  │ [              ]    [                   ] │
  │ Área *                                   │
  │ [ Selecciona…                        ⌄ ] │
  ├──────────────────────────────────────────┤
  │                    [Cancelar] [Guardar]  │
  └──────────────────────────────────────────┘
  · Ver: campos en solo lectura y un único botón "Cerrar"
  · Crear/Editar: formulario en emergente con validación
  · Al guardar: toast de éxito (si hay <ToastProvider>)
*/
export function RecordModal({
  open,
  mode,
  fields,
  initialValues,
  title,
  onClose,
  onSave,
  toastOnSave = true,
  saveLabel = "Guardar",
}: RecordModalProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const formId = useId();
  const toast = useToastOptional();

  // Los valores iniciales pueden llegar como objeto nuevo en cada render:
  // se guardan en un ref y solo se reinicia cuando cambia su contenido.
  const initialRef = useRef(initialValues);
  const initialKey = JSON.stringify(initialValues ?? {});
  const initialKeyRef = useRef<string | null>(null);

  useEffect(() => {
    initialRef.current = initialValues;
  });

  useEffect(() => {
    if (!open) {
      initialKeyRef.current = null;
      return;
    }
    // Solo reinicia al abrir o cuando cambian de verdad los valores iniciales
    if (initialKeyRef.current === initialKey) return;
    initialKeyRef.current = initialKey;
    setValues({ ...initialRef.current });
    setErrors({});
    setTouched({});
  }, [open, initialKey]);

  const visibleFields = useMemo(
    () => fields.filter((f) => !f.modes || f.modes.includes(mode)),
    [fields, mode],
  );

  const setValue = (name: string, value: string) => {
    setValues((old) => ({ ...old, [name]: value }));
    setErrors((old) => {
      if (!old[name]) return old;
      const next = { ...old };
      delete next[name];
      return next;
    });
  };

  const validate = () => {
    const next: Record<string, string> = {};
    for (const f of visibleFields) {
      const raw = values[f.name] ?? "";
      const value = raw.trim();
      if (f.required && !value) {
        next[f.name] = "Este campo es obligatorio.";
        continue;
      }
      if (f.type === "email" && value && !emailRe.test(value)) {
        next[f.name] = "Escribe un correo válido.";
        continue;
      }
      const custom = f.validate?.(raw, values);
      if (custom) next[f.name] = custom;
    }
    return next;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === "view") return;
    const next = validate();
    setErrors(next);
    setTouched(
      Object.fromEntries(
        visibleFields.map((f) => [f.name, true] as [string, boolean]),
      ) as Record<string, boolean>,
    );
    if (Object.keys(next).length > 0) return;

    const clean = Object.fromEntries(
      visibleFields.map((f) => [f.name, (values[f.name] ?? "").trim()] as [string, string]),
    ) as Record<string, string>;
    onSave?.(clean, mode);
    if (toastOnSave) {
      toast?.({
        type: "success",
        title: mode === "create" ? "Registro creado" : "Cambios guardados",
        text: mode === "create" ? "El nuevo registro ya está en la lista." : "La información se actualizó correctamente.",
        group: "record-modal",
      });
    }
    onClose();
  };

  const labelFor = (f: RecordField) => (f.required ? `${f.label} *` : f.label);
  const display = (f: RecordField) => {
    const value = values[f.name] ?? "";
    if (!value) return "—";
    if (f.type === "select") return f.options?.find(([v]) => v === value)?.[1] ?? value;
    return value;
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title ?? titles[mode]}
      maxWidth={mode === "view" ? 520 : 620}
      footer={
        mode === "view" ? (
          <ModalButton autoFocus onClick={onClose}>
            Cerrar
          </ModalButton>
        ) : (
          <>
            <ModalButton onClick={onClose}>Cancelar</ModalButton>
            <button
              type="submit"
              form={formId}
              className="h-11 rounded-lg border border-red-700 bg-red-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-red-600"
            >
              {saveLabel}
            </button>
          </>
        )
      }
    >
      {mode === "view" ? (
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {visibleFields.map((f) => (
            <div key={f.name} className={f.fullWidth ? "sm:col-span-2" : ""}>
              <dt className="text-sm text-neutral-500">{f.label}</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words font-medium text-neutral-100">
                {display(f)}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <form id={formId} noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          {visibleFields.map((f) => {
            const error = touched[f.name] ? errors[f.name] : undefined;
            const className = f.fullWidth ? "sm:col-span-2" : "";

            if (f.type === "select") {
              return (
                <SelectField
                  key={f.name}
                  label={labelFor(f)}
                  className={className}
                  value={values[f.name] ?? ""}
                  options={f.options ?? []}
                  placeholder={f.placeholder}
                  error={error}
                  onChange={(v) => setValue(f.name, v)}
                />
              );
            }

            if (f.type === "textarea") {
              const inputId = `${formId}-${f.name}`;
              const msgId = `${inputId}-msg`;
              return (
                <div key={f.name} className={`space-y-1.5 ${className}`}>
                  <label htmlFor={inputId} className="block text-sm text-neutral-400">
                    {labelFor(f)}
                  </label>
                  <textarea
                    id={inputId}
                    value={values[f.name] ?? ""}
                    placeholder={f.placeholder}
                    aria-invalid={!!error}
                    aria-describedby={error || f.hint ? msgId : undefined}
                    onChange={(e) => setValue(f.name, e.target.value)}
                    onBlur={() => setTouched((old) => ({ ...old, [f.name]: true }))}
                    className={`${textareaClass} ${
                      error ? "border-red-700 focus:border-red-600 focus:ring-red-900/40" : "border-neutral-800 focus:border-red-700 focus:ring-red-900/40"
                    }`}
                  />
                  {(error || f.hint) && (
                    <p id={msgId} className={`flex items-center gap-1.5 text-xs ${error ? "text-red-400" : "text-neutral-500"}`}>
                      {error && <Icon name="alert-circle" size={14} />}
                      {error ?? f.hint}
                    </p>
                  )}
                </div>
              );
            }

            return (
              <TextField
                key={f.name}
                label={labelFor(f)}
                className={className}
                type={f.type ?? "text"}
                value={values[f.name] ?? ""}
                placeholder={f.placeholder}
                error={error}
                hint={f.hint}
                onChange={(e) => setValue(f.name, e.target.value)}
                onBlur={() => setTouched((old) => ({ ...old, [f.name]: true }))}
              />
            );
          })}
        </form>
      )}
    </Modal>
  );
}
