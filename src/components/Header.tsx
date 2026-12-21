import { Icon } from './Icons';

interface HeaderProps {
  profile: string;
  onBook: () => void;
  onTrips: () => void;
  onOffers: () => void;
  onHelp: () => void;
  onProfile: () => void;
  onMenu: () => void;
}

export function Header({
  profile,
  onBook,
  onTrips,
  onOffers,
  onHelp,
  onProfile,
  onMenu,
}: HeaderProps) {
  return (
    <header>
      <a href="#hero" className="brand" aria-label="Rove home">
        <img src="/assets/rove.svg" alt="" />
        Rove
      </a>
      <nav aria-label="Main">
        <button type="button" aria-current="page" onClick={onBook}>
          Book a bus
        </button>
        <button type="button" onClick={onTrips}>
          My trips
        </button>
        <button type="button" onClick={onOffers}>
          Offers
        </button>
      </nav>
      <div className="user-tools">
        <button type="button" className="help" onClick={onHelp}>
          <Icon name="support" />
          Help
        </button>
        <button type="button" className="profile" onClick={onProfile}>
          <Icon name="person" />
          <span>{profile || 'Sign in'}</span>
        </button>
        <button
          type="button"
          className="hamburger"
          aria-label="Open menu"
          onClick={onMenu}
        >
          <Icon name="menu" />
        </button>
      </div>
    </header>
  );
}
