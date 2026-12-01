"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, EmptyState, ErrorBox, Loading, PageHeader } from "./ui";
import { useToast } from "./Toast";
import { api, errorMessage } from "@/lib/fetcher";
import { formatDate } from "@/lib/format";
import { useFetch } from "@/lib/useFetch";
import type { ClassItem, User } from "@/types";

/** Searchable, filterable table of students or teachers for the admin. */
export default function UserList({ role }: { role: "student" | "teacher" }) {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [className, setClassName] = useState("");
  const [status, setStatus] = useState("");
  const [busyId, setBusyId] = useState("");

  const params = new URLSearchParams({ role, q, className, status });
  const { data, loading, error, reload } = useFetch<{ users: User[] }>(`/api/users?${params}`);
  const { data: classData } = useFetch<{ classes: ClassItem[] }>(role === "student" ? "/api/classes" : null);

  const title = role === "student" ? "Students" : "Teachers";

  async function toggleActive(user: User) {
    setBusyId(user._id);
    try {
      await api(`/api/users/${user._id}`, { method: "PUT", body: { isActive: !user.isActive } });
      toast.success(`${user.name} is now ${user.isActive ? "inactive" : "active"}`);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusyId("");
    }
  }

  async function remove(user: User) {
    const warning =
      role === "student"
        ? "This also deletes all of their submissions."
        : "This also deletes all of their assignments and those assignments' submissions.";
    if (!confirm(`Delete ${user.name}? ${warning}`)) return;
    setBusyId(user._id);
    try {
      await api(`/api/users/${user._id}`, { method: "DELETE" });
      toast.success(`${user.name} deleted`);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusyId("");
    }
  }

  return (
    <>
      <PageHeader
        title={title}
        subtitle={`View and manage all ${title.toLowerCase()}.`}
        action={<Link href={`/admin/users/new?role=${role}`} className="btn-primary">Add {role}</Link>}
      />

      <div className="card mb-4 grid gap-3 sm:grid-cols-3">
        <input className="input" placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} />
        {role === "student" && (
          <select className="input" value={className} onChange={(e) => setClassName(e.target.value)}>
            <option value="">All classes</option>
            {classData?.classes.map((c) => (
              <option key={c._id} value={c.label}>{c.label}</option>
            ))}
          </select>
        )}
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {loading && !data && <Loading />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && data.users.length === 0 && <EmptyState text={`No ${title.toLowerCase()} found.`} />}

      {data && data.users.length > 0 && (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                {role === "student" && <th>Class</th>}
                <th>Status</th>
                <th className="hidden md:table-cell">Joined</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.users.map((user) => (
                <tr key={user._id}>
                  <td className="font-medium">{user.name}</td>
                  <td className="text-slate-600">{user.email}</td>
                  {role === "student" && <td>{user.className}</td>}
                  <td><Badge status={user.isActive ? "active" : "inactive"} /></td>
                  <td className="hidden text-slate-500 md:table-cell">{formatDate(user.createdAt)}</td>
                  <td>
                    <div className="flex justify-end gap-2 whitespace-nowrap">
                      <Link href={`/admin/users/${user._id}/edit`} className="btn-secondary px-3 py-1">Edit</Link>
                      <button disabled={busyId === user._id} onClick={() => toggleActive(user)} className="btn-secondary px-3 py-1">
                        {user.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button disabled={busyId === user._id} onClick={() => remove(user)} className="btn-danger px-3 py-1">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
