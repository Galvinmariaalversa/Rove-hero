import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

interface ProfileSheetProps {
  profile: string;
  onSignIn: (name: string) => void;
  onSignOut: () => void;
}

export function ProfileSheet({
  profile,
  onSignIn,
  onSignOut,
}: ProfileSheetProps) {
  const [name, setName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!profile) {
      inputRef.current?.focus();
    }
  }, [profile]);

  if (profile) {
    return (
      <>
        <p id="nickname">{profile}</p>
        <p className="muted">
          This demo profile and your saved trips stay in this browser. Signing
          out clears the name and keeps the trips.
        </p>
        <button type="button" className="primary" onClick={onSignOut}>
          Sign out
        </button>
      </>
    );
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = inputRef.current;
    if (!name.trim()) {
      if (input) {
        input.setCustomValidity('Enter a display name.');
        input.reportValidity();
      }
      return;
    }
    onSignIn(name);
  };

  return (
    <>
      <p>Try a demo profile on this device. Your name stays in this browser.</p>
      <form id="profile-form" onSubmit={handleSubmit}>
        <label htmlFor="nickname">Display name</label>
        <input
          ref={inputRef}
          id="nickname"
          maxLength={24}
          required
          placeholder="Your first name"
          autoComplete="off"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            e.target.setCustomValidity('');
          }}
        />
        <button type="submit" className="primary">
          Continue
        </button>
      </form>
    </>
  );
}
