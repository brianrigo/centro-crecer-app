import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

interface Props {
  user: any;
  onCompleted: () => void;
}

export const ForcePasswordChange: React.FC<Props> = ({ user, onCompleted }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setErrorMsg('');

    if (currentPassword !== user.temporary_password) {
      setErrorMsg('La contraseña actual es incorrecta.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Las nuevas contraseñas no coinciden.');
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from('user_profiles')
      .update({
        temporary_password: newPassword,
        must_change_password: false
      })
      .eq('id', user.id);

    setSaving(false);

    if (error) {
      setErrorMsg('Error al actualizar la contraseña.');
      return;
    }

    const updatedUser = {
      ...user,
      temporary_password: newPassword,
      must_change_password: false
    };

    localStorage.setItem(
      'loggedUserProfile',
      JSON.stringify(updatedUser)
    );

    onCompleted();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-md space-y-5">

        <div>
          <h1 className="text-2xl font-bold">
            Cambio obligatorio de contraseña
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Por seguridad, debe definir una nueva contraseña antes de continuar.
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        <input
          type="password"
          placeholder="Contraseña actual"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full border rounded-xl p-3"
        />

        <input
          type="password"
          placeholder="Nueva contraseña"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full border rounded-xl p-3"
        />

        <input
          type="password"
          placeholder="Confirmar nueva contraseña"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full border rounded-xl p-3"
        />

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-blue-600 text-white rounded-xl py-3 font-semibold"
        >
          {saving ? 'Guardando...' : 'Actualizar contraseña'}
        </button>

      </div>
    </div>
  );
};