import { initials } from '../utils/format';

export default function Avatar({ user, size = 40 }) {
  if (!user) return null;

  if (user.avatar) {
    return (
      <img
        src={user.avatar}
        alt=""
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: user.avatarColor,
        color: '#FAF7F2',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-display)',
        fontWeight: 600,
        fontSize: size * 0.4,
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      {initials(user.name)}
    </div>
  );
}