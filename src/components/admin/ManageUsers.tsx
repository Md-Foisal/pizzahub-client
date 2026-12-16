"use client";

import { Ban, Eye, Search, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import { useDashboardMe } from "@/components/dashboard/MeContext";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PremiumMark from "@/components/shared/PremiumMark";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api";
import { initials, shortDate } from "@/lib/format";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: string;
  isBlocked?: boolean;
  businessName?: string | null;
  subscriptionPlan?: string;
  createdAt: string;
}

interface UserDetails {
  user: AdminUser;
  stats: Record<string, number>;
}

export default function ManageUsers() {
  const { me } = useDashboardMe();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [details, setDetails] = useState<UserDetails | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      const q = new URLSearchParams();
      if (search.trim()) q.set("search", search.trim());
      if (role !== "all") q.set("role", role);
      api<{ users: AdminUser[] }>(`/api/admin/users?${q}`, { auth: true })
        .then((d) => setUsers(d.users))
        .catch((e) => {
          toast.error(errorMessage(e));
          setUsers([]);
        });
    }, 300);
    return () => clearTimeout(t);
  }, [search, role]);

  async function setBlocked(u: AdminUser, blocked: boolean) {
    try {
      await api(`/api/admin/users/${u.id}/block`, { method: "PATCH", body: { blocked }, auth: true });
      setUsers((list) => list?.map((x) => (x.id === u.id ? { ...x, isBlocked: blocked } : x)) || null);
      toast.success(blocked ? `${u.name} is blocked` : `${u.name} is unblocked`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  async function openDetails(u: AdminUser) {
    try {
      setDetails(await api<UserDetails>(`/api/admin/users/${u.id}`, { auth: true }));
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <PageHeader title="Manage Users" text="Search people, see details and block anyone breaking the rules." />
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_200px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email" className="h-10 pl-9" />
        </div>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger className="h-10 w-full" aria-label="Filter by role"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="customer">Customers</SelectItem>
            <SelectItem value="vendor">Vendors</SelectItem>
            <SelectItem value="admin">Admins</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users === null ? (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Loading users...</TableCell></TableRow>
            ) : users.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">No users match</TableCell></TableRow>
            ) : (
              users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-9">
                        <AvatarImage src={u.image || undefined} alt={u.name} />
                        <AvatarFallback>{initials(u.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="max-w-48 truncate font-medium">{u.name}</p>
                        <p className="max-w-48 truncate text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="capitalize">{u.role}</Badge>
                    {u.subscriptionPlan === "premium" && u.role === "vendor" && <PremiumMark className="ml-2" />}
                  </TableCell>
                  <TableCell><StatusBadge status={u.isBlocked ? "blocked" : "active"} /></TableCell>
                  <TableCell className="text-sm">{shortDate(u.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openDetails(u)} aria-label="View user"><Eye className="size-4" /></Button>
                      {u.role !== "admin" && u.id !== me.id &&
                        (u.isBlocked ? (
                          <ConfirmDialog title={`Unblock ${u.name}?`} text="They'll be able to use the platform again." confirmLabel="Unblock" onConfirm={() => setBlocked(u, false)} trigger={<Button variant="ghost" size="sm" className="text-green-700 dark:text-green-400"><ShieldCheck className="size-4" /> Unblock</Button>} />
                        ) : (
                          <ConfirmDialog danger title={`Block ${u.name}?`} text="They won't be able to use dashboards, order or sell until unblocked." confirmLabel="Block" onConfirm={() => setBlocked(u, true)} trigger={<Button variant="ghost" size="sm" className="text-destructive"><Ban className="size-4" /> Block</Button>} />
                        ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!details} onOpenChange={(v) => !v && setDetails(null)}>
        <DialogContent>
          {details && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <Avatar className="size-12">
                    <AvatarImage src={details.user.image || undefined} alt={details.user.name} />
                    <AvatarFallback>{initials(details.user.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle className="font-heading text-xl">{details.user.name}</DialogTitle>
                    <DialogDescription>{details.user.email}</DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-muted-foreground">Role</dt><dd className="font-medium capitalize">{details.user.role}</dd></div>
                <div><dt className="text-muted-foreground">Status</dt><dd><StatusBadge status={details.user.isBlocked ? "blocked" : "active"} /></dd></div>
                {details.user.businessName && <div><dt className="text-muted-foreground">Shop</dt><dd className="font-medium">{details.user.businessName}</dd></div>}
                {details.user.role === "vendor" && <div><dt className="text-muted-foreground">Plan</dt><dd className="font-medium capitalize">{details.user.subscriptionPlan || "free"}</dd></div>}
                <div><dt className="text-muted-foreground">Joined</dt><dd className="font-medium">{shortDate(details.user.createdAt)}</dd></div>
                {Object.entries(details.stats || {}).map(([k, v]) => (
                  <div key={k}><dt className="capitalize text-muted-foreground">{k.replace(/([A-Z])/g, " $1").toLowerCase()}</dt><dd className="font-medium">{v}</dd></div>
                ))}
              </dl>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
