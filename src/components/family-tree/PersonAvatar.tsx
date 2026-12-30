import type { Person } from '@/types/family';

export function fullName(person: Person): string {
  return [person.first_name, person.last_name].filter(Boolean).join(' ');
}

const sizes = {
  sm: 'w-10 h-10 text-sm',
  lg: 'w-24 h-24 text-2xl',
};

export default function PersonAvatar({
  person,
  size,
}: {
  person: Person;
  size: keyof typeof sizes;
}) {
  if (person.photo_url) {
    return (
      // Photos live on arbitrary hosts and the site has no image optimiser.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={person.photo_url}
        alt=""
        referrerPolicy="no-referrer"
        className={`${sizes[size]} rounded-full object-cover border border-border`}
      />
    );
  }
  const initials = `${person.first_name[0]}${person.last_name?.[0] ?? ''}`.toUpperCase();
  return (
    <div
      className={`${sizes[size]} rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold`}
    >
      {initials}
    </div>
  );
}
