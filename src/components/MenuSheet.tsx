import type { SheetType } from '../types/booking';

interface MenuSheetProps {
  onSelect: (action: 'book' | Exclude<SheetType, 'from' | 'to' | 'date' | 'results' | 'profile' | 'menu'>) => void;
}

const MENU_ITEMS: Array<{
  action: 'book' | 'trips' | 'offers' | 'help';
  label: string;
}> = [
  { action: 'book', label: 'Book a bus' },
  { action: 'trips', label: 'My trips' },
  { action: 'offers', label: 'Offers' },
  { action: 'help', label: 'Help' },
];

export function MenuSheet({ onSelect }: MenuSheetProps) {
  return (
    <>
      {MENU_ITEMS.map(({ action, label }) => (
        <button
          key={action}
          type="button"
          className="menu-item"
          onClick={() => onSelect(action)}
        >
          {label}
        </button>
      ))}
    </>
  );
}
