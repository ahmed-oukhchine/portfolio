export function BrandMark({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M20 3.5 34.5 11.75v16.5L20 36.5 5.5 28.25v-16.5L20 3.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M20 12v5M22.6 21.8l5.6 2.7M17.4 21.8l-5.6 2.7"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="2.8" fill="currentColor" />
      <circle cx="20" cy="9" r="1.7" fill="currentColor" />
      <circle cx="30.5" cy="26" r="1.7" fill="currentColor" />
      <circle cx="9.5" cy="26" r="1.7" fill="currentColor" />
    </svg>
  )
}
