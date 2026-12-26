import { getInitials } from '../../utils/initials.js';

export const Avatar = ({ name, color = '#2563EB', size = 40 }) => {
  const fontSize = Math.max(11, Math.round(size * 0.36));

  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        fontSize,
      }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
};
