function getAgentAvatarVariant(
  agentName: string,
  index = 0,
  explicitVariant?: number,
): number {
  if (typeof explicitVariant === 'number' && explicitVariant >= 0) {
    return explicitVariant % 6;
  }
  const lower = agentName.trim().toLowerCase();
  if (lower.includes('market entry')) return 0;
  if (lower.includes('distribution')) return 1;
  if (lower.includes('financial')) return 2;
  if (lower.includes('customer discovery')) return 3;
  if (lower.includes('executive brief')) return 4;
  return index % 6;
}

interface AgentAvatarProps {
  name: string;
  index?: number;
  variant?: number;
  avatarUrl?: string;
  size?: number;
}

export function AgentAvatar({
  name,
  index = 0,
  variant,
  avatarUrl,
  size = 38,
}: AgentAvatarProps) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name || 'Agent avatar'}
        className="block shrink-0 rounded-[10px] object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  const resolvedVariant = getAgentAvatarVariant(name, index, variant);

  if (resolvedVariant === 0) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="block shrink-0 rounded-[10px] object-cover"
      >
        <rect width="36" height="36" rx="10" fill="#cff9ee" />
        <rect x="10" y="16" width="4" height="3.5" fill="#0d8b74" />
        <rect x="22" y="16" width="4" height="3.5" fill="#0d8b74" />
      </svg>
    );
  }

  if (resolvedVariant === 1) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="block shrink-0 rounded-[10px] object-cover"
      >
        <rect width="36" height="36" rx="10" fill="#e1f0fe" />
        <rect x="11" y="10" width="4" height="3.5" fill="#0274d8" />
        <rect x="21" y="10" width="4" height="3.5" fill="#0274d8" />
        <rect x="15" y="13.5" width="6" height="3.5" fill="#0274d8" />
        <rect x="11" y="17" width="4" height="7" fill="#70b4eb" />
        <rect x="21" y="17" width="4" height="7" fill="#70b4eb" />
      </svg>
    );
  }

  if (resolvedVariant === 2) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="block shrink-0 rounded-[10px] object-cover"
      >
        <rect width="36" height="36" rx="10" fill="#fbf1ca" />
        <rect x="14" y="11.5" width="8" height="4" fill="#df7208" />
        <rect x="10" y="15.5" width="16" height="7.5" fill="#e5a95e" />
      </svg>
    );
  }

  if (resolvedVariant === 3) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="block shrink-0 rounded-[10px] object-cover"
      >
        <rect width="36" height="36" rx="10" fill="#fde4ea" />
        <rect x="11" y="13" width="4" height="3.5" fill="#f0789a" />
        <rect x="21" y="13" width="4" height="3.5" fill="#f0789a" />
        <rect x="15" y="16.5" width="6" height="3.5" fill="#f42964" />
      </svg>
    );
  }

  if (resolvedVariant === 4) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="block shrink-0 rounded-[10px] object-cover"
      >
        <rect width="36" height="36" rx="10" fill="#fbf1ca" />
        <rect x="14" y="10.5" width="8" height="3.5" fill="#e5a95e" />
        <rect x="14" y="16.5" width="8" height="3.5" fill="#df7208" />
        <rect x="10.5" y="20" width="3.5" height="3.5" fill="#e5a95e" />
        <rect x="22" y="20" width="3.5" height="3.5" fill="#e5a95e" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="block shrink-0 rounded-[10px] object-cover"
    >
      <rect width="36" height="36" rx="10" fill="#e1f0fe" />
      <rect x="10.5" y="9.5" width="3.5" height="3.5" fill="#0274d8" />
      <rect x="22" y="9.5" width="3.5" height="3.5" fill="#0274d8" />
      <rect x="10.5" y="13" width="3.5" height="3.5" fill="#70b4eb" />
      <rect x="22" y="13" width="3.5" height="3.5" fill="#70b4eb" />
      <rect x="14" y="16.5" width="8" height="3.5" fill="#0274d8" />
      <rect x="10.5" y="20" width="3.5" height="3.5" fill="#70b4eb" />
      <rect x="22" y="20" width="3.5" height="3.5" fill="#70b4eb" />
    </svg>
  );
}
