// Campo de contraseña con botón Mostrar/Ocultar opcional (toggle).
import { useState } from 'react';
import FormField from './FormField';

export default function PasswordField({ label, name, error, hint, toggle = false, ...inputProps }) {
  const [show, setShow] = useState(false);
  const input = (
    <input id={name} name={name} className={error ? 'is-invalid' : ''} type={toggle && show ? 'text' : 'password'}
      placeholder="••••••••••" aria-invalid={Boolean(error)} {...inputProps} />
  );
  return (
    <FormField label={label} name={name} error={error} hint={hint}>
      {toggle ? (
        <div className="pass-wrap">
          {input}
          <button type="button" className="pass-toggle" onClick={() => setShow(s => !s)}>{show ? 'Ocultar' : 'Mostrar'}</button>
        </div>
      ) : input}
    </FormField>
  );
}
