import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  auth,
  signInWithGoogle,
  signOutUser,
} from './lib/firebase';
import { PageRoute, ServiceCode } from './types/logistics';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { TrackPage } from './pages/TrackPage';
import { BookingPage } from './pages/BookingPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [trackingQuery, setTrackingQuery] = useState('');
  const [bookingService, setBookingService] = useState<ServiceCode>('FTL');
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return unsubscribe;
  }, []);

  const navigateTo = (page: PageRoute) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTrackId = (trackingId: string) => {
    setTrackingQuery(trackingId);
    setCurrentPage('track');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookService = (service: ServiceCode) => {
    setBookingService(service);
    setCurrentPage('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = async (): Promise<User | null> => {
    try {
      const cred = await signInWithGoogle();
      return cred.user;
    } catch (error) {
      console.error('Google Sign-In cancelled or failed:', error);
      return null;
    }
  };

  const handleSignOut = () => {
    void signOutUser();
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F4F6F8] text-[#0A0A0A]">
        <SiteHeader
          currentPage={currentPage}
          onNavigate={navigateTo}
          onBookService={handleBookService}
        />

        <main className="flex-1">
          {currentPage === 'home' && (
            <HomePage
              user={user}
              onNavigate={navigateTo}
              onTrackId={handleTrackId}
              onBookService={handleBookService}
              onSignIn={handleSignIn}
            />
          )}
          {currentPage === 'services' && (
            <ServicesPage onBookService={handleBookService} />
          )}
          {currentPage === 'track' && (
            <TrackPage
              user={user}
              initialTrackingId={trackingQuery}
              onNavigateBooking={() => navigateTo('booking')}
            />
          )}
          {currentPage === 'booking' && (
            <BookingPage
              user={user}
              initialService={bookingService}
              onTrackId={handleTrackId}
              onSignIn={handleSignIn}
            />
          )}
          {currentPage === 'about' && <AboutPage onNavigate={navigateTo} />}
          {currentPage === 'contact' && (
            <ContactPage user={user} onSignIn={handleSignIn} />
          )}
        </main>

        <SiteFooter
          onNavigate={navigateTo}
          onBookService={handleBookService}
          user={user}
          onSignIn={() => void handleSignIn()}
          onSignOut={handleSignOut}
        />

        <FloatingWhatsApp />
      </div>
    </ErrorBoundary>
  );
}
