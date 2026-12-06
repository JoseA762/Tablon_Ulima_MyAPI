// Avatar del usuario: foto o iniciales. size: 'sm' | 'md' | 'lg' | 'xl'
import { iniciales } from '../../utils/format';

export default function UserAvatar({ user, size = 'md', className = '', children, ...rest }) {
  if (!user) return null;
  return (
    <div className={`user-avatar user-avatar-${size}${user.foto ? ' has-photo' : ''} ${className}`.trim()} {...rest}>
      {user.foto ? <img src={user.foto} alt="" /> : <span aria-hidden="true">{iniciales(user)}</span>}
      {children}
    </div>
  );
}
