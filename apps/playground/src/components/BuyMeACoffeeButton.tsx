export const BMC_URL = "https://www.buymeacoffee.com/huesion";

export function BuyMeACoffeeButton() {
  return (
    <a
      href={BMC_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-[4px] border border-black bg-[#5F7FFF] px-4 py-2.5 text-body font-semibold text-white transition-opacity hover:opacity-90"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="size-5 shrink-0"
      >
        <path
          d="M5.5 7.5h13l-1.2 11a2.5 2.5 0 0 1-2.5 2.2H9.2a2.5 2.5 0 0 1-2.5-2.2l-1.2-11Z"
          fill="#ffffff"
          stroke="#000000"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M4.5 7.5h15V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v1.5Z"
          fill="#ffffff"
          stroke="#000000"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 4.5 9.2 3h5.6l.7 1.5"
          stroke="#000000"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7.2 12.2c2.5 1.2 6.8-1.2 9.6 0l-.6 5.6a1.5 1.5 0 0 1-1.5 1.3H9.3a1.5 1.5 0 0 1-1.5-1.3l-.6-5.6Z"
          fill="#FFDD00"
        />
      </svg>
      <span>Buy me a coffee</span>
    </a>
  );
}
