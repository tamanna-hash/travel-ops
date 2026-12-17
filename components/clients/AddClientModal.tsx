"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, Loader2 } from "lucide-react";
import { useDemoStore } from "@/store/demo";
import { COUNTRY_OPTIONS, STAFF_OPTIONS } from "@/lib/clients-data";
import { TODAY } from "@/lib/constants";
import type { Client, AgencyId } from "@/types";

const schema = z.object({
  name: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  nationality: z.enum([
    "UK", "Canada", "Germany", "France", "Australia",
    "UAE", "Sweden", "Japan", "Nigeria", "Chile",
  ]).refine(Boolean, { message: "Select a nationality" }),
  passportNumber: z
    .string()
    .min(6, "Passport number must be at least 6 characters")
    .regex(/^[A-Z0-9-]+$/i, "Passport number can only contain letters, numbers, and hyphens"),
  passportExpiry: z.string().min(1, "Passport expiry date is required"),
  assignedStaff: z.enum([
    "Sarah Jenkins", "Marcus Vance", "David Kim", "Olivia Chen",
  ]).refine(Boolean, { message: "Select an assigned staff member" }),
  agencyId: z.enum(["meridian-global", "apex-horizon"]),
});

type FormValues = z.infer<typeof schema>;

interface AddClientModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (client: Client) => void;
}

export function AddClientModal({ open, onClose, onSuccess }: AddClientModalProps) {
  const addClient = useDemoStore((s) => s.addClient);
  const addedClients = useDemoStore((s) => s.addedClients);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      agencyId: "meridian-global",
      nationality: "UK",
      assignedStaff: "Sarah Jenkins",
    },
  });

  const onSubmit = async (values: FormValues) => {
    // Simulate async save (demo — not a real API call)
    await new Promise((r) => setTimeout(r, 600));

    const newId = `CL-${2000 + addedClients.length + 1}`;
    const client: Client = {
      id: newId,
      clientCode: newId,
      name: values.name,
      email: values.email,
      nationality: values.nationality,
      passportNumber: values.passportNumber.toUpperCase(),
      passportIssueDate: TODAY.toISOString().split("T")[0],
      passportExpiry: values.passportExpiry,
      assignedStaff: values.assignedStaff,
      status: "active",
      agencyId: values.agencyId as AgencyId,
      createdAt: TODAY.toISOString(),
    };

    addClient(client);
    reset();
    onSuccess(client);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Dialog — full-width sheet on mobile, centered on desktop */}
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Add New Client</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              All fields are required unless marked optional
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="px-6 py-5 space-y-5">
          {/* Full Name */}
          <Field label="Full Name" error={errors.name?.message}>
            <input
              {...register("name")}
              type="text"
              placeholder="e.g. Tariq Al-Mansoor"
              className={inputCls(!!errors.name)}
              autoComplete="off"
            />
          </Field>

          {/* Email */}
          <Field label="Email Address" error={errors.email?.message}>
            <input
              {...register("email")}
              type="email"
              placeholder="e.g. client@example.com"
              className={inputCls(!!errors.email)}
            />
          </Field>

          {/* Nationality + Agency — 2 col */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Nationality" error={errors.nationality?.message}>
              <select {...register("nationality")} className={inputCls(!!errors.nationality)}>
                {COUNTRY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Agency" error={errors.agencyId?.message}>
              <select {...register("agencyId")} className={inputCls(!!errors.agencyId)}>
                <option value="meridian-global">Meridian Global</option>
                <option value="apex-horizon">Apex Horizon</option>
              </select>
            </Field>
          </div>

          {/* Passport Number + Expiry — 2 col */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Passport Number" error={errors.passportNumber?.message}>
              <input
                {...register("passportNumber")}
                type="text"
                placeholder="e.g. P-04520814"
                className={inputCls(!!errors.passportNumber)}
                autoComplete="off"
              />
            </Field>

            <Field label="Passport Expiry" error={errors.passportExpiry?.message}>
              <input
                {...register("passportExpiry")}
                type="date"
                className={inputCls(!!errors.passportExpiry)}
              />
            </Field>
          </div>

          {/* Assigned Staff */}
          <Field label="Assigned Staff" error={errors.assignedStaff?.message}>
            <select {...register("assignedStaff")} className={inputCls(!!errors.assignedStaff)}>
              {STAFF_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>

          {/* Demo note */}
          <p className="text-xs text-gray-400 italic">
            This is a demo — no data is stored on a server.
          </p>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting ? "Adding…" : "Add Client"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** Labelled field wrapper */
function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function inputCls(hasError: boolean) {
  return `w-full px-3 py-2 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
    hasError ? "border-red-400 bg-red-50" : "border-gray-300"
  }`;
}
