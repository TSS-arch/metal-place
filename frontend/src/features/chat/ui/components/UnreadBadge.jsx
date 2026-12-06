import React from "react";

/**
 * WhatsApp-style unread pill. Renders nothing when count is 0.
 * Shows "99+" for large counts.
 */
const UnreadBadge = ({ count = 0, className = "" }) => {
  if (!count) return null;
  return (
    <span
      className={[
        "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5",
        "rounded-full bg-green-500 text-white text-xs font-semibold leading-none",
        className,
      ].join(" ")}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
};

export default UnreadBadge;
