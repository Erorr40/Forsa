import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function HomeFilledIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M11.47 3.84a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.06l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 0 0 1.061 1.06l8.69-8.69Z" />
      <path d="m12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z" />
    </svg>
  );
}

export function EventsFilledIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <rect x="4" y="6.5" width="24" height="21.5" rx="3.5" fill="currentColor" />
      <rect x="9" y="3" width="3" height="6" rx="1.5" fill="currentColor" />
      <rect x="20" y="3" width="3" height="6" rx="1.5" fill="currentColor" />
      <rect x="7" y="13" width="18" height="2" rx="1" fill="#15151B" />
      <rect x="7.5" y="17.5" width="3.5" height="3" rx="0.8" fill="#15151B" />
      <rect x="14.25" y="17.5" width="3.5" height="3" rx="0.8" fill="#15151B" />
      <rect x="21" y="17.5" width="3.5" height="3" rx="0.8" fill="#15151B" />
      <rect x="7.5" y="22.5" width="3.5" height="3" rx="0.8" fill="#15151B" />
      <rect x="14.25" y="22.5" width="3.5" height="3" rx="0.8" fill="#15151B" />
    </svg>
  );
}

export function CompetitionsFilledIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M9 5C9 4.44772 9.44772 4 10 4H22C22.5523 4 23 4.44772 23 5V7H26.5C27.3284 7 28 7.67157 28 8.5V11C28 14.0376 25.7568 16.5504 22.838 16.9422C21.8559 18.884 19.9922 20.2899 17.75 20.6725V24.5H21.5C22.3284 24.5 23 25.1716 23 26V27.5C23 27.7761 22.7761 28 22.5 28H9.5C9.22386 28 9 27.7761 9 27.5V26C9 25.1716 9.67157 24.5 10.5 24.5H14.25V20.6725C12.0078 20.2899 10.1441 18.884 9.16197 16.9422C6.24321 16.5504 4 14.0376 4 11V8.5C4 7.67157 4.67157 7 5.5 7H9V5ZM6.5 9.5V11C6.5 12.6606 7.56217 14.0725 9.04684 14.5955C9.01577 14.2348 9 13.8691 9 13.5V9.5H6.5ZM23 9.5V13.5C23 13.8691 22.9842 14.2348 22.9532 14.5955C24.4378 14.0725 25.5 12.6606 25.5 11V9.5H23Z" />
    </svg>
  );
}

export function TrainingFilledIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <path
        d="M15.2 8.2C12.7 6.6 8.9 5.8 4.8 6.4C3.8 6.55 3 7.4 3 8.4V23.2C3 24.4 4.05 25.3 5.23 25.1C9.1 24.45 12.5 25.15 15.2 26.8V8.2Z"
        fill="currentColor"
      />
      <path
        d="M16.8 8.2C19.3 6.6 23.1 5.8 27.2 6.4C28.2 6.55 29 7.4 29 8.4V23.2C29 24.4 27.95 25.3 26.77 25.1C22.9 24.45 19.5 25.15 16.8 26.8V8.2Z"
        fill="currentColor"
      />
      <path d="M6.5 11.2C8.6 10.9 10.7 11.2 12.5 11.9" stroke="#15151B" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M6.5 15.2C8.6 14.9 10.7 15.2 12.5 15.9" stroke="#15151B" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M25.5 11.2C23.4 10.9 21.3 11.2 19.5 11.9" stroke="#15151B" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M25.5 15.2C23.4 14.9 21.3 15.2 19.5 15.9" stroke="#15151B" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function VolunteeringFilledIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M16 27.6C15.6 27.6 15.2 27.45 14.9 27.18C9.8 22.65 4 17.55 4 11.45C4 7.4 7.15 4.4 11.15 4.4C13.35 4.4 15.05 5.45 16 6.85C16.95 5.45 18.65 4.4 20.85 4.4C24.85 4.4 28 7.4 28 11.45C28 17.55 22.2 22.65 17.1 27.18C16.8 27.45 16.4 27.6 16 27.6Z" />
    </svg>
  );
}

export function ScholarshipsFilledIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}>
      <circle cx="16" cy="12" r="8" />
      <path d="M11.5 19.2V28.5L16 25.8L20.5 28.5V19.2C19.15 19.72 17.62 20 16 20C14.38 20 12.85 19.72 11.5 19.2Z" />
      <path
        d="M16 7.8L17.25 10.35L20.05 10.75L18.02 12.72L18.5 15.5L16 14.18L13.5 15.5L13.98 12.72L11.95 10.75L14.75 10.35L16 7.8Z"
        fill="#15151B"
      />
    </svg>
  );
}

export function CoursesFilledIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <rect x="4" y="6" width="24" height="17" rx="3" fill="currentColor" />
      <path d="M13.5 11.5L19.5 14.5L13.5 17.5V11.5Z" fill="#15151B" />
      <rect x="11" y="25" width="10" height="2.4" rx="1.2" fill="currentColor" />
    </svg>
  );
}

export function EducationCapFilledIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M16 5L3 11.5L16 18L26.5 12.75V20.5H29V11.5L16 5Z" />
      <path d="M8 16.4V22.2C8 24.4 11.58 26.5 16 26.5C20.42 26.5 24 24.4 24 22.2V16.4L16 20.4L8 16.4Z" />
    </svg>
  );
}

export function SchoolFinderFilledIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <path d="M16 4L10 9.5V27H22V9.5L16 4Z" fill="currentColor" />
      <path d="M4 14.5L10 12V27H4V14.5Z" fill="currentColor" />
      <path d="M28 14.5L22 12V27H28V14.5Z" fill="currentColor" />
      <circle cx="16" cy="11.5" r="2.1" fill="#13131A" />
      <path d="M14 27V21.5C14 20.4 14.9 19.5 16 19.5C17.1 19.5 18 20.4 18 21.5V27H14Z" fill="#13131A" />
      <rect x="6" y="16.5" width="2" height="2.5" rx="0.4" fill="#13131A" />
      <rect x="6" y="21" width="2" height="2.5" rx="0.4" fill="#13131A" />
      <rect x="24" y="16.5" width="2" height="2.5" rx="0.4" fill="#13131A" />
      <rect x="24" y="21" width="2" height="2.5" rx="0.4" fill="#13131A" />
    </svg>
  );
}

export function UniversityFinderFilledIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M16 4L4 10.5H28L16 4Z" />
      <rect x="5.5" y="11.5" width="21" height="2.2" rx="0.6" />
      <rect x="7" y="15" width="2.8" height="9" rx="0.5" />
      <rect x="12.2" y="15" width="2.8" height="9" rx="0.5" />
      <rect x="17" y="15" width="2.8" height="9" rx="0.5" />
      <rect x="22.2" y="15" width="2.8" height="9" rx="0.5" />
      <rect x="4" y="25" width="24" height="2.6" rx="0.8" />
    </svg>
  );
}
