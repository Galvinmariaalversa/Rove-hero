import { useRef, useState } from 'react';
import { HeroScene } from './canvas/HeroScene';
import { getInitialReducedMotion } from './canvas/journeyEngine';
import { BookingForm } from './components/BookingForm';
import { CityPicker } from './components/CityPicker';
import { DateCalendar } from './components/DateCalendar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HelpSheet } from './components/HelpSheet';
import { Icon, IconSprite } from './components/Icons';
import { JourneysSections } from './components/JourneysSections';
import { MenuSheet } from './components/MenuSheet';
import { MyTrips } from './components/MyTrips';
import { OffersSheet } from './components/OffersSheet';
import { ProfileSheet } from './components/ProfileSheet';
import { SheetModal } from './components/SheetModal';
import { TripResults } from './components/TripResults';
import { tripName } from './data/roveData';
import { useRoveStore } from './state/useRoveStore';
import type { SheetType } from './types/booking';

function getSheetTitle(
  activeSheet: SheetType | null,
  profile: string,
  fromIndex: number,
  toIndex: number,
): string {
  switch (activeSheet) {
    case 'from':
      return 'Leaving from';
    case 'to':
      return 'Travelling to';
    case 'date':
      return 'Departure date';
    case 'results':
      return tripName(fromIndex, toIndex);
    case 'trips':
      return 'My trips';
    case 'profile':
      return profile ? 'Your profile' : 'Sign in';
    case 'offers':
      return 'Offers';
    case 'help':
      return 'How can we help?';
    case 'menu':
      return 'Menu';
    default:
      return '';
  }
}

export default function App() {
  const store = useRoveStore();
  const [paused, setPaused] = useState<boolean>(() =>
    getInitialReducedMotion(),
  );
  const heroRef = useRef<HTMLDivElement>(null);
  const motionRef = useRef<HTMLButtonElement>(null);

  const sheetTitle = getSheetTitle(
    store.activeSheet,
    store.profile,
    store.routes.from,
    store.routes.to,
  );

  const handleBookFromHeader = () => {
    store.openSheet('from');
  };

  return (
    <>
      <IconSprite />
      <main>
        <div className="hero" id="hero" ref={heroRef}>
          <HeroScene
            paused={paused}
            onPausedChange={setPaused}
            heroRef={heroRef}
            motionRef={motionRef}
          />
          <Header
            profile={store.profile}
            onBook={handleBookFromHeader}
            onTrips={() => store.openSheet('trips')}
            onOffers={() => store.openSheet('offers')}
            onHelp={() => store.openSheet('help')}
            onProfile={() => store.openSheet('profile')}
            onMenu={() => store.openSheet('menu')}
          />
          <div className="copy">
            <div className="eyebrow">
              <Icon name="moon" />
              Overnight travel
            </div>
            <h1>
              <span>Ride tonight.</span> <em>Arrive rested.</em>
            </h1>
            <p>Book sleeper buses across South India.</p>
          </div>
          <BookingForm
            routes={store.routes}
            departure={store.departure}
            swapTurn={store.swapTurn}
            onOpenFrom={() => store.openSheet('from')}
            onOpenTo={() => store.openSheet('to')}
            onSwap={store.swapRoutes}
            onOpenDate={() => store.openSheet('date')}
            onSearch={() => store.openSheet('results')}
          />
          <button
            ref={motionRef}
            id="motion"
            type="button"
            className="motion"
            aria-label={paused ? 'Resume animation' : 'Pause animation'}
            title={paused ? 'Resume animation' : 'Pause animation'}
            onClick={() => setPaused((p) => !p)}
          >
            <Icon name={paused ? 'play' : 'pause'} />
          </button>
          <span id="announce" aria-live="polite" className="sr-only">
            {store.announcement}
          </span>
        </div>

        <JourneysSections
          departure={store.departure}
          promo={store.promo}
          onOpenDate={() => store.openSheet('date')}
          onSelectFeaturedRoute={store.selectFeaturedRoute}
          onTogglePromo={store.togglePromo}
        />

        <Footer
          onOpenTrips={() => store.openSheet('trips')}
          onOpenHelp={() => store.openSheet('help')}
          onOpenOffers={() => store.openSheet('offers')}
          onSelectRoute={store.selectFeaturedRoute}
        />
      </main>

      <SheetModal
        isOpen={store.activeSheet !== null}
        title={sheetTitle}
        onClose={store.closeSheet}
      >
        {(store.activeSheet === 'from' || store.activeSheet === 'to') && (
          <CityPicker
            field={store.activeSheet}
            routes={store.routes}
            onSelect={store.setCity}
          />
        )}
        {store.activeSheet === 'date' && (
          <DateCalendar
            today={store.today}
            departure={store.departure}
            onSelectDate={store.setDepartureDate}
          />
        )}
        {store.activeSheet === 'results' && (
          <TripResults
            routes={store.routes}
            departure={store.departure}
            promo={store.promo}
            saved={store.saved}
            onToggleSave={store.toggleSaveTrip}
            onOpenTrips={() => store.openSheet('trips')}
          />
        )}
        {store.activeSheet === 'trips' && (
          <MyTrips
            saved={store.saved}
            onRemove={store.removeSavedTrip}
            onFindBus={() => store.openSheet('from')}
          />
        )}
        {store.activeSheet === 'profile' && (
          <ProfileSheet
            profile={store.profile}
            onSignIn={store.signIn}
            onSignOut={store.signOut}
          />
        )}
        {store.activeSheet === 'offers' && (
          <OffersSheet
            promo={store.promo}
            onTogglePromo={store.togglePromo}
          />
        )}
        {store.activeSheet === 'help' && <HelpSheet />}
        {store.activeSheet === 'menu' && (
          <MenuSheet
            onSelect={(action) => {
              if (action === 'book') {
                store.openSheet('from');
              } else {
                store.openSheet(action);
              }
            }}
          />
        )}
      </SheetModal>
    </>
  );
}
