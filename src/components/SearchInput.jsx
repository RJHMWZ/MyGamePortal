import { useEffect, useRef, useState } from "react";

// Keep the IME draft local. Router navigation must only see committed text.
export default function SearchInput({ value, onValueChange, ...props }) {
  const [draft, setDraft] = useState(value);
  const composing = useRef(false);
  const compositionEnded = useRef(-Infinity);
  useEffect(() => {
    if (!composing.current) setDraft(value);
  }, [value]);
  return (
    <input
      {...props}
      value={draft}
      onChange={(event) => {
        const next = event.target.value;
        setDraft(next);
        if (!composing.current && !event.nativeEvent.isComposing)
          onValueChange(next);
      }}
      onCompositionStart={() => {
        composing.current = true;
      }}
      onCompositionEnd={(event) => {
        composing.current = false;
        compositionEnded.current = Date.now();
        setDraft(event.currentTarget.value);
        onValueChange(event.currentTarget.value);
      }}
      onKeyDown={(event) => {
        if (
          event.key === "Enter" &&
          (composing.current ||
            event.nativeEvent.isComposing ||
            event.keyCode === 229 ||
            Date.now() - compositionEnded.current < 100)
        ) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    />
  );
}
