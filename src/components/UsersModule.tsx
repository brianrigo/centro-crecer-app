import React from 'react';
import { useApp } from '../AppContext';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Pencil, Trash2 } from 'lucide-react';

export const UsersModule: React.FC = () => {
    const { userProfiles, currentUser } = useApp();
    const [showForm, setShowForm] = useState(false);
    const [editingUserId, setEditingUserId] = useState<string | null>(null);
    const [newUser, setNewUser] = useState({
    username: '',
    fullName: '',
    email: '',
    role: 'Profesional',
    temporaryPassword: ''
  });
  const handleSaveUser = async () => {

  if (editingUserId) {

    const { error } = await supabase
      .from('user_profiles')
      .update({
        username: newUser.username.trim(),
        full_name: newUser.fullName,
        email: newUser.email,
        role: newUser.role
      })
      .eq('id', editingUserId);

    if (error) {
      alert(`Error actualizando: ${error.message}`);
      return;
    }

    alert('Usuario actualizado correctamente');

  } else {

    const { error } = await supabase
      .from('user_profiles')
      .insert({
        center_id: '11111111-1111-1111-1111-111111111111',
        username: newUser.username.trim(),
        full_name: newUser.fullName,
        email: newUser.email,
        role: newUser.role,
        status: 'Activo',
        temporary_password: newUser.temporaryPassword,
        must_change_password: true
      });

    if (error) {
      alert(`Error: ${error.message}`);
      return;
    }

    alert('Usuario creado correctamente');
  }

  window.location.reload();
};
    return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Gestión de Usuarios
          </h2>

          <p className="text-slate-500 text-sm mt-1">
            Administración de accesos y perfiles del sistema.
          </p>
        </div>

        <button
  onClick={() => setShowForm(!showForm)}
  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold"
>
  {showForm ? 'Cancelar' : '+ Nuevo Usuario'}
</button>
      </div>
{showForm && (
  <div className="mb-6 p-4 border border-slate-200 rounded-2xl bg-slate-50 space-y-4">

    <input
      type="text"
      placeholder="Nombre de usuario"
      value={newUser.username}
      onChange={(e) =>
        setNewUser({ ...newUser, username: e.target.value })
      }
      className="w-full border rounded-xl px-3 py-2"
    />

    <input
      type="text"
      placeholder="Nombre completo"
      value={newUser.fullName}
      onChange={(e) =>
        setNewUser({ ...newUser, fullName: e.target.value })
      }
      className="w-full border rounded-xl px-3 py-2"
    />

    <input
      type="email"
      placeholder="Email"
      value={newUser.email}
      onChange={(e) =>
        setNewUser({ ...newUser, email: e.target.value })
      }
      className="w-full border rounded-xl px-3 py-2"
    />

    <select
      value={newUser.role}
      onChange={(e) =>
        setNewUser({ ...newUser, role: e.target.value })
      }
      className="w-full border rounded-xl px-3 py-2"
    >
      <option value="Profesional">Profesional</option>

      <option value="Administrativo">
        Administrativo
      </option>

      {currentUser.role === 'Administrador' && (
        <option value="Administrador">
          Administrador
        </option>
      )}
    </select>

    <input
      type="text"
      placeholder="Contraseña temporal"
      value={newUser.temporaryPassword}
      onChange={(e) =>
        setNewUser({
          ...newUser,
          temporaryPassword: e.target.value
        })
      }
      className="w-full border rounded-xl px-3 py-2"
    />
    <div className="flex gap-2 pt-2">

  <button
    type="button"
    onClick={handleSaveUser}
    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold"
  >
    {editingUserId ? 'Actualizar Usuario' : 'Guardar Usuario'}
  </button>

  <button
    type="button"
    onClick={() => setShowForm(false)}
    className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-xl text-sm font-semibold"
  >
    Cancelar
  </button>

</div>

  </div>
)}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="py-3">Usuario</th>
              <th>Nombre</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Cambio clave</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {userProfiles.map(user => (
              <tr key={user.id} className="border-b">
                <td className="py-4 font-medium">
                  {user.username}
                </td>

                <td>
                  {user.name}
                </td>

                <td>
                  {user.role}
                </td>

                <td>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      user.status === 'Activo'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {user.status}
                  </span>
                </td>

                <td>
                  {user.mustChangePassword ? (
                    <span className="text-amber-600 font-semibold">
                      Pendiente
                    </span>
                  ) : (
                    <span className="text-emerald-600 font-semibold">
                      OK
                    </span>
                  )}
                </td>
                <td>
  <div className="flex items-center gap-2">

    <button
      onClick={() => {
        setEditingUserId(user.id);

        setNewUser({
          username: user.username,
          fullName: user.fullName || user.name,
          email: user.email || '',
          role: user.role,
          temporaryPassword: ''
        });

        setShowForm(true);
      }}
      className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-semibold transition"
    >
      <Pencil size={14} />
      Editar
    </button>

    <button
      onClick={async () => {

        if (!confirm(`¿Eliminar al usuario ${user.name}?`)) {
          return;
        }

        const { error } = await supabase
          .from('user_profiles')
          .delete()
          .eq('id', user.id);

        if (error) {
          alert(`Error: ${error.message}`);
          return;
        }

        alert('Usuario eliminado correctamente');

        window.location.reload();
      }}
      className="flex items-center gap-1 px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold transition"
    >
      <Trash2 size={14} />
      Eliminar
    </button>

  </div>
</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};