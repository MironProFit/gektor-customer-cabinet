export interface DropdownPlacement {
  openUp: boolean;
  maxHeight: number;
}

export function getDropdownPlacement(
  trigger: HTMLElement | null,
  preferredMaxHeight = 420,
): DropdownPlacement {
  if (!trigger || typeof window === "undefined") {
    return { openUp: false, maxHeight: preferredMaxHeight };
  }

  const rect = trigger.getBoundingClientRect();
  const gap = 8;
  const margin = 16;
  const spaceBelow = window.innerHeight - rect.bottom - margin - gap;
  const spaceAbove = rect.top - margin - gap;
  const comfortableHeight = Math.min(preferredMaxHeight, 280);
  const openUp = spaceBelow < comfortableHeight && spaceAbove > spaceBelow;
  const available = openUp ? spaceAbove : spaceBelow;
  const maxHeight = Math.max(
    120,
    Math.min(preferredMaxHeight, available),
  );

  return { openUp, maxHeight };
}
