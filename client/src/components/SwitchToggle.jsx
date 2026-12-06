import React, { useId } from 'react';

const SUPPORTS_NATIVE_SWITCH =
  typeof HTMLInputElement !== 'undefined' && 'switch' in HTMLInputElement.prototype;

/**
 * Accessible binary toggle switch using native <input type="checkbox" switch>
 * where supported, falling back to styled checkbox + role="switch" otherwise.
 */
export default function SwitchToggle({
  checked,
  onChange,
  label,
  description,
  id: customId,
  disabled = false,
}) {
  const generatedId = useId();
  const inputId = customId || generatedId;

  const inputProps = SUPPORTS_NATIVE_SWITCH
    ? { switch: '' }
    : { role: 'switch', 'aria-checked': checked, className: 'civic-switch-fallback' };

  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <label htmlFor={inputId} className="flex-1 cursor-pointer select-none">
        <div className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">{label}</div>
        {description && (
          <div className="text-[11px] text-slate-500 leading-snug mt-0.5">{description}</div>
        )}
      </label>
      <input
        id={inputId}
        type="checkbox"
        checked={Boolean(checked)}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        {...inputProps}
      />
    </div>
  );
}
