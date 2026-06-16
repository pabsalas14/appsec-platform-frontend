"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Loader2, Pencil, Plus, Trash2, UserX } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableRow,
  DataTableTh,
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Input,
  PageHeader,
  PageWrapper,
  SearchInput,
  Select,
  Switch,
} from '@/components/ui';
import {
  useAdminUsers,
  useAdminValidRoles,
  useCreateAdminUser,
  useDeleteAdminUser,
  useReassignOwnership,
  useResetUserPassword,
  useUpdateAdminUser,
} from '@/hooks/useAdminUsers';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { extractErrorMessage, formatDate } from '@/lib/utils';
import type { User } from '@/types';

type CreateFormData = {
  username: string;
  email: string;
  password: string;
  full_name: string;
  role: string;
  is_active: boolean;
};

type UpdateFormData = {
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
};

function CreateUserDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreated?: (created: CreateFormData) => void;
}) {
  const createMut = useCreateAdminUser();
  const { data: roleOptions, isLoading: rolesLoading } = useAdminValidRoles();
  const roleValues = useMemo(() => (roleOptions ?? []).map((r) => r.value), [roleOptions]);

  const createSchema = useMemo(
    () =>
      z
        .object({
          username: z.string().min(3).max(150),
          email: z.string().email(),
          password: z.string().min(8).max(128),
          full_name: z.string().max(255),
          role: z.string(),
          is_active: z.boolean(),
        })
        .superRefine((data, ctx) => {
          if (roleValues.length > 0 && !roleValues.includes(data.role)) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Rol inválido', path: ['role'] });
          }
        }),
    [roleValues],
  );

  const form = useForm<CreateFormData>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      full_name: '',
      role: 'user',
      is_active: true,
    },
  });

  const onSubmit = (data: CreateFormData) => {
    createMut.mutate(data, {
      onSuccess: () => {
        toast.success('User created');
        onCreated?.(data);
        form.reset();
        onOpenChange(false);
      },
      onError: (err) => toast.error(extractErrorMessage(err, 'Failed to create user')),
    });
  };

  const roleSelectOptions = useMemo(
    () => (roleOptions ?? []).map((r) => ({ value: r.value, label: r.label })),
    [roleOptions],
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create user</DialogTitle>
        </DialogHeader>
        {rolesLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : !roleOptions?.length ? (
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">
              No hay roles disponibles para asignar. Verifica el catálogo en Administración &gt; Roles.
            </p>
            <div className="flex justify-end">
              <DialogClose asChild>
                <Button type="button" variant="outline">Cerrar</Button>
              </DialogClose>
            </div>
          </div>
        ) : (
        <form className="space-y-3" onSubmit={form.handleSubmit(onSubmit)}>
          <Input placeholder="Username" {...form.register('username')} />
          <Input placeholder="Email" type="email" {...form.register('email')} />
          <Input placeholder="Initial password (min 8 chars)" type="password" {...form.register('password')} />
          <Input placeholder="Full name (optional)" {...form.register('full_name')} />
          <Select
            options={roleSelectOptions}
            {...form.register('role')}
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...form.register('is_active')} className="h-4 w-4 rounded border-input" />
            Active account
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={createMut.isPending}>
              {createMut.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create
            </Button>
          </div>
        </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function EditUserDialog({
  user,
  onClose,
  onSuggestReassign,
}: {
  user: User | null;
  onClose: () => void;
  /** Al pasar de activo → inactivo, ofrece saltar a la reasignación masiva. */
  onSuggestReassign?: (userId: string) => void;
}) {
  const updateMut = useUpdateAdminUser();
  const { data: roleOptions } = useAdminValidRoles();
  const roleValues = useMemo(() => (roleOptions ?? []).map((r) => r.value), [roleOptions]);

  const updateSchema = useMemo(
    () =>
      z
        .object({
          email: z.string().email(),
          full_name: z.string().max(255),
          role: z.string(),
          is_active: z.boolean(),
        })
        .superRefine((data, ctx) => {
          const allowed =
            roleValues.length === 0 ||
            roleValues.includes(data.role) ||
            (user != null && data.role === user.role);
          if (!allowed) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Rol inválido', path: ['role'] });
          }
        }),
    [roleValues, user],
  );

  const editRoleOptions = useMemo(() => {
    const base = (roleOptions ?? []).map((r) => ({ value: r.value, label: r.label }));
    if (user && !base.some((o) => o.value === user.role)) {
      return [...base, { value: user.role, label: user.role }];
    }
    return base;
  }, [roleOptions, user]);

  const form = useForm<UpdateFormData>({
    resolver: zodResolver(updateSchema),
    defaultValues: user
      ? {
          email: user.email,
          full_name: user.full_name ?? '',
          role: user.role ?? 'user',
          is_active: user.is_active,
        }
      : { email: '', full_name: '', role: 'user', is_active: true },
    values: user
      ? {
          email: user.email,
          full_name: user.full_name ?? '',
          role: user.role ?? 'user',
          is_active: user.is_active,
        }
      : undefined,
  });

  if (!user) return null;

  const onSubmit = (data: UpdateFormData) => {
    const wasActive = user.is_active;
    updateMut.mutate(
      { id: user.id, data },
      {
        onSuccess: () => {
          toast.success('User updated');
          if (wasActive && data.is_active === false && onSuggestReassign) {
            toast.message('Usuario desactivado', {
              description: 'Reasigna sus registros en la tarjeta «Reasignación masiva» si aplica.',
              action: {
                label: 'Preseleccionar origen',
                onClick: () => onSuggestReassign(user.id),
              },
            });
          }
          onClose();
        },
        onError: (err) => toast.error(extractErrorMessage(err, 'Failed to update user')),
      },
    );
  };

  return (
    <Dialog open={!!user} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit user</DialogTitle>
        </DialogHeader>
        <form className="space-y-3" onSubmit={form.handleSubmit(onSubmit)}>
          <Input placeholder="Email" type="email" {...form.register('email')} />
          <Input placeholder="Full name" {...form.register('full_name')} />
          <Select options={editRoleOptions} {...form.register('role')} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...form.register('is_active')} className="h-4 w-4 rounded border-input" />
            Active account
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={updateMut.isPending}>
              {updateMut.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ResetPasswordDialog({
  user,
  onClose,
}: {
  user: User | null;
  onClose: () => void;
}) {
  const resetMut = useResetUserPassword();
  const [password, setPassword] = useState('');

  if (!user) return null;

  const submit = () => {
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters.');
      return;
    }
    resetMut.mutate(
      { id: user.id, password },
      {
        onSuccess: () => {
          toast.success('Password reset');
          setPassword('');
          onClose();
        },
        onError: (err) => toast.error(extractErrorMessage(err, 'Failed to reset')),
      },
    );
  };

  return (
    <Dialog open={!!user} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reset password — {user.username}</DialogTitle>
        </DialogHeader>
        <Input
          type="password"
          placeholder="New password (min 8 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="flex justify-end gap-2 pt-2">
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={submit} disabled={resetMut.isPending}>
            {resetMut.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Reset
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminUsersPage() {
  const { data: me } = useCurrentUser();
  const { data: roleOptions } = useAdminValidRoles();
  const roleLabelByValue = useMemo(() => {
    const m: Record<string, string> = {};
    for (const r of roleOptions ?? []) {
      m[r.value] = r.label;
    }
    return m;
  }, [roleOptions]);

  const filterRoleOptions = useMemo(
    () => [
      { value: '', label: 'Todos los roles' },
      ...(roleOptions ?? []).map((r) => ({ value: r.value, label: r.label })),
    ],
    [roleOptions],
  );

  const [q, setQ] = useState('');
  const [role, setRole] = useState<string>('');
  const [onlyActive, setOnlyActive] = useState<boolean | undefined>(undefined);
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [resetting, setResetting] = useState<User | null>(null);
  const [fromUserId, setFromUserId] = useState('');
  const [toUserId, setToUserId] = useState('');

  const params = {
    q: q || undefined,
    role: role || undefined,
    is_active: onlyActive,
    page,
    page_size: 25,
  };
  const { data, isLoading, isError, error, refetch, isFetching } = useAdminUsers(params);
  const deleteMut = useDeleteAdminUser();
  const reassignMut = useReassignOwnership();

  useEffect(() => {
    if (page > 1 && data && data.items.length === 0) {
      setPage(1);
    }
  }, [data, page]);

  return (
    <PageWrapper className="space-y-6 p-6">
      <PageHeader
        title="Users"
        description="Gestionar cuentas de usuario: crear, editar, resetear contraseña, desactivar o eliminar."
      >
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> New user
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[220px]">
          <SearchInput value={q} onChange={setQ} placeholder="Search username or email..." />
        </div>
        <Select
          options={filterRoleOptions}
          value={role}
          onChange={(e) => setRole(e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={onlyActive === true}
            onCheckedChange={(v) => setOnlyActive(v ? true : undefined)}
          />
          Active only
        </label>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Reasignación masiva (offboarding)</CardTitle>
          <p className="text-sm text-muted-foreground">
            Transfiere ownership de registros activos entre usuarios para evitar pendientes huérfanos.
          </p>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          <Select
            options={[
              { value: '', label: 'Usuario origen' },
              ...(data?.items ?? []).map((u) => ({ value: u.id, label: `${u.username} (${u.email})` })),
            ]}
            value={fromUserId}
            onChange={(e) => setFromUserId(e.target.value)}
          />
          <Select
            options={[
              { value: '', label: 'Usuario destino' },
              ...(data?.items ?? [])
                .filter((u) => u.id !== fromUserId)
                .map((u) => ({ value: u.id, label: `${u.username} (${u.email})` })),
            ]}
            value={toUserId}
            onChange={(e) => setToUserId(e.target.value)}
          />
          <Button
            type="button"
            disabled={!fromUserId || !toUserId || reassignMut.isPending}
            onClick={() =>
              reassignMut.mutate(
                { fromUserId, toUserId },
                {
                  onSuccess: (r) =>
                    toast.success(
                      `Reasignación completada (${Object.entries(r.updated)
                        .map(([k, v]) => `${k}:${v}`)
                        .join(', ')})`,
                    ),
                  onError: (err) => toast.error(extractErrorMessage(err, 'Error al reasignar ownership')),
                },
              )
            }
          >
            {reassignMut.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Reasignar ownership
          </Button>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-3 p-5">
            <p className="text-sm text-destructive">
              No se pudo cargar el listado de usuarios: {extractErrorMessage(error, 'Error desconocido')}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
              {isFetching && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Reintentar
            </Button>
          </CardContent>
        </Card>
      ) : (data?.items?.length ?? 0) === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-2 p-5">
            <p className="text-sm text-muted-foreground">
              No hay usuarios para los filtros actuales.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQ('');
                setRole('');
                setOnlyActive(undefined);
                setPage(1);
                void refetch();
              }}
            >
              Limpiar filtros
            </Button>
          </CardContent>
        </Card>
      ) : (
        <DataTable>
          <DataTableHead>
            <DataTableTh>Username</DataTableTh>
            <DataTableTh>Email</DataTableTh>
            <DataTableTh>Role</DataTableTh>
            <DataTableTh>Status</DataTableTh>
            <DataTableTh>Created</DataTableTh>
            <DataTableTh className="text-right">Actions</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {(data?.items ?? []).map((user) => (
              <DataTableRow key={user.id}>
                <DataTableCell className="font-medium">{user.username}</DataTableCell>
                <DataTableCell className="text-muted-foreground">{user.email}</DataTableCell>
                <DataTableCell>
                  <Badge variant="default">
                    {roleLabelByValue[user.role] ?? user.role}
                  </Badge>
                </DataTableCell>
                <DataTableCell>
                  {user.is_active ? (
                    <Badge variant="default" className="bg-emerald-500/10 text-emerald-400">Active</Badge>
                  ) : (
                    <Badge variant="default" className="bg-muted text-muted-foreground">Inactive</Badge>
                  )}
                </DataTableCell>
                <DataTableCell className="text-sm text-muted-foreground">
                  {formatDate(user.created_at)}
                </DataTableCell>
                <DataTableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setEditing(user)} title="Edit">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setResetting(user)} title="Reset password">
                      <KeyRound className="h-4 w-4" />
                    </Button>
                    {me?.id !== user.id && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" title="Delete">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete user?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete {user.username} and all owned tasks/projects.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                deleteMut.mutate(user.id, {
                                  onSuccess: () => toast.success('User deleted'),
                                  onError: (err) => toast.error(extractErrorMessage(err, 'Failed')),
                                })
                              }
                              className="bg-destructive text-destructive-foreground"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                    {me?.id === user.id && (
                      <Button variant="ghost" size="sm" disabled title="Cannot delete yourself">
                        <UserX className="h-4 w-4 text-muted-foreground/50" />
                      </Button>
                    )}
                  </div>
                </DataTableCell>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}

      {data && data.pagination.total_pages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Page {data.pagination.page} / {data.pagination.total_pages} ({data.pagination.total} users)
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= data.pagination.total_pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <CreateUserDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(created) => {
          // El backend ordena por fecha desc; al crear, el nuevo usuario queda en página 1.
          setPage(1);
          // Si había filtro por rol distinto, el nuevo usuario puede "desaparecer".
          if (role && role !== created.role) {
            setRole('');
          }
        }}
      />
      <EditUserDialog
        user={editing}
        onClose={() => setEditing(null)}
        onSuggestReassign={(id) => {
          setFromUserId(id);
        }}
      />
      <ResetPasswordDialog user={resetting} onClose={() => setResetting(null)} />
    </PageWrapper>
  );
}
