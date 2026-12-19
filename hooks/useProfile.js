import { useUser } from '../services/authService';
import { useAppStore } from '../store/appStore';

function getInitials(label = '') {
  const parts = label.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PZ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function useProfile() {
  const user = useUser();
  const { displayName, avatar } = useAppStore();

  const isGuest = !user || Boolean(user.isAnonymous);
  const resolvedName = isGuest ? 'Guest' : (displayName || user.displayName || user.email?.split('@')[0] || 'Member');
  const resolvedEmail = isGuest ? '' : (user.email || '');
  const resolvedAvatar = isGuest ? null : avatar;

  return {
    user,
    isGuest,
    isMember: !isGuest,
    name: resolvedName,
    email: resolvedEmail,
    avatar: resolvedAvatar,
    initials: getInitials(isGuest ? 'PhysioZine' : resolvedName),
  };
}