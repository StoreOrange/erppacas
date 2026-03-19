const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

// Este tipo representa el payload minimo que el login necesita enviar.
type LoginPayload = {
  username: string;
  password: string;
};

// Estos tipos nos ayudan a mantener contrato claro entre backend y frontend.
export type UserProfile = {
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
};

export type CurrentUser = {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
  is_superuser: boolean;
  roles: string[];
  profile: UserProfile | null;
};

export type RoleOption = {
  name: string;
  label: string;
};

export type UserFormPayload = {
  username: string;
  email: string;
  password: string;
  is_active: boolean;
  role_names: string[];
  profile: UserProfile;
};

// Esta funcion centraliza el login para no repetir fetch en varias pantallas.
export async function loginRequest(payload: LoginPayload) {
  const response = await fetch(`${API_URL}/api/auth/login/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail ?? "No se pudo iniciar sesion.");
  }

  return data as { access: string; refresh: string };
}

// Esta funcion pide al backend el usuario autenticado actual usando JWT.
export async function fetchCurrentUser(accessToken: string) {
  const response = await fetch(`${API_URL}/api/auth/me/`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail ?? "No se pudo cargar el usuario.");
  }

  return data as CurrentUser;
}

// Lista usuarios para la pantalla de gestion.
export async function listUsersRequest(accessToken: string) {
  const response = await fetch(`${API_URL}/api/auth/users/`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail ?? "No se pudieron cargar los usuarios.");
  }
  return data as CurrentUser[];
}

// Lista los roles base del ERP.
export async function listRolesRequest(accessToken: string) {
  const response = await fetch(`${API_URL}/api/auth/roles/`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail ?? "No se pudieron cargar los roles.");
  }
  return data as RoleOption[];
}

// Crea un usuario nuevo desde el modulo de administracion.
export async function createUserRequest(
  accessToken: string,
  payload: UserFormPayload,
) {
  const response = await fetch(`${API_URL}/api/auth/users/create/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail ?? "No se pudo crear el usuario.");
  }
  return data as CurrentUser;
}

// Actualiza datos, roles y estado de un usuario existente.
export async function updateUserRequest(
  accessToken: string,
  userId: number,
  payload: UserFormPayload,
) {
  const response = await fetch(`${API_URL}/api/auth/users/${userId}/`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail ?? "No se pudo actualizar el usuario.");
  }
  return data as CurrentUser;
}

// Activa o desactiva usuarios sin borrar informacion historica.
export async function toggleUserStatusRequest(
  accessToken: string,
  userId: number,
  isActive: boolean,
) {
  const response = await fetch(`${API_URL}/api/auth/users/${userId}/status/`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ is_active: isActive }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail ?? "No se pudo cambiar el estado del usuario.");
  }
  return data as CurrentUser;
}
