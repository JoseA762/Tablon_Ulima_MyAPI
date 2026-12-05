// Campo de formulario compartido: etiqueta + control + ayuda + error junto al campo.
//   options → <select> · multiline → <textarea> · prefix='S/' → monto · children → control personalizado
export default function FormField({ label, name, error, hint, options, placeholder, children, multiline, prefix, counter, ...inputProps }) {
  const cls = error ? 'is-invalid' : '';
  const ids = { id: name, name, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${name}-error` : hint ? `${name}-hint` : undefined };
  let control = children;
  if (!control && options) {
    control = (
      <select className={cls} {...ids} {...inputProps}>
        <option value="">{placeholder}</option>
        {options.map(o => (typeof o === 'string'
          ? <option key={o} value={o}>{o}</option>
          : <option key={o.value} value={o.value}>{o.label}</option>))}
      </select>
    );
  } else if (!control && multiline) {
    control = <textarea className={cls} placeholder={placeholder} rows={4} {...ids} {...inputProps} />;
  } else if (!control) {
    control = <input className={cls} placeholder={placeholder} {...ids} {...inputProps} />;
  }
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {prefix ? <div className={`input-prefix${error ? ' is-invalid' : ''}`}><span>{prefix}</span>{control}</div> : control}
      {(hint || counter) && (
        <span className="hint" id={`${name}-hint`}>{hint}{hint && counter ? ' ' : ''}{counter}</span>
      )}
      {error && <span className="error-msg" id={`${name}-error`}>{error}</span>}
    </div>
  );
}
