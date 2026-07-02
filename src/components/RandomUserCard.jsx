import React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = "https://randomuser.me/api/";

const FIELD_CONFIG = [
  {
    id: "name",
    label: "Hi, My name is",
    icon: UserIcon,
    getValue: (user) => `${user.name.first} ${user.name.last}`
  },
  {
    id: "email",
    label: "My email address is",
    icon: MailIcon,
    getValue: (user) => user.email
  },
  {
    id: "birthday",
    label: "My birthday is",
    icon: CalendarIcon,
    getValue: (user) =>
      new Intl.DateTimeFormat("en", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric"
      }).format(new Date(user.dob.date))
  },
  {
    id: "location",
    label: "My address is",
    icon: MapPinIcon,
    getValue: (user) =>
      `${user.location.street.number} ${user.location.street.name}`
  },
  {
    id: "phone",
    label: "My phone number is",
    icon: PhoneIcon,
    getValue: (user) => user.phone
  },
  {
    id: "password",
    label: "My password is",
    icon: LockIcon,
    getValue: (user) => user.login.password
  }
];

export function RandomUserCard() {
  const [user, setUser] = useState(null);
  const [activeFieldId, setActiveFieldId] = useState(FIELD_CONFIG[0].id);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const fetchUser = useCallback(async (signal) => {
    setStatus("loading");
    setError("");

    try {
      const response = await fetch(API_URL, { signal });

      if (!response.ok) {
        throw new Error("Unable to load user");
      }

      const data = await response.json();
      const [nextUser] = data.results;

      setUser(nextUser);
      setActiveFieldId(FIELD_CONFIG[0].id);
      setStatus("success");
    } catch (requestError) {
      if (requestError.name === "AbortError") return;

      setError("We could not fetch a user. Please try again.");
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchUser(controller.signal);

    return () => controller.abort();
  }, [fetchUser]);

  const activeField = useMemo(
    () => FIELD_CONFIG.find((field) => field.id === activeFieldId),
    [activeFieldId]
  );

  const displayValue = user && activeField ? activeField.getValue(user) : "";

  return (
    <section className="user-card" aria-busy={status === "loading"}>
      <div className="user-card__header">
        <div className="user-card__avatar-wrap">
          {user ? (
            <img
              className="user-card__avatar"
              src={user.picture.large}
              alt={`${user.name.first} ${user.name.last}`}
            />
          ) : (
            <div className="user-card__avatar user-card__avatar--placeholder" />
          )}
        </div>
      </div>

      <div className="user-card__body">
        {status === "error" ? (
          <div className="user-card__feedback" role="alert">
            <p>{error}</p>
            <button className="user-card__retry" onClick={() => fetchUser()}>
              Try again
            </button>
          </div>
        ) : (
          <>
            <p className="user-card__label">
              {status === "loading" ? "Loading profile..." : activeField.label}
            </p>
            <p key={activeFieldId + displayValue} className="user-card__value">
              {status === "loading" ? "Please wait" : displayValue}
            </p>

            <div className="user-card__actions" aria-label="User details">
              {FIELD_CONFIG.map((field) => {
                const Icon = field.icon;
                const isActive = activeFieldId === field.id;

                return (
                  <button
                    key={field.id}
                    className="user-card__icon-button"
                    type="button"
                    aria-label={field.label}
                    aria-pressed={isActive}
                    disabled={status !== "success"}
                    onMouseEnter={() => setActiveFieldId(field.id)}
                    onFocus={() => setActiveFieldId(field.id)}
                    onClick={() => setActiveFieldId(field.id)}
                  >
                    <Icon />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 12.2a4.4 4.4 0 1 0 0-8.8 4.4 4.4 0 0 0 0 8.8Z" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6.5h16v11H4z" />
      <path d="m4.8 7.2 7.2 5.5 7.2-5.5" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 5.5h14v14H5z" />
      <path d="M8 3.5v4M16 3.5v4M5 9.5h14" />
      <path d="M8.5 13h.1M12 13h.1M15.5 13h.1M8.5 16h.1M12 16h.1" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21s6-5.2 6-11a6 6 0 0 0-12 0c0 5.8 6 11 6 11Z" />
      <path d="M12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.2 4.5 10 7.2 8.2 9c.9 1.9 2.5 3.5 4.8 4.8l1.8-1.8 2.7 2.8-1.2 3.4c-.2.5-.7.8-1.2.7C9.8 18.1 5.9 14.2 5.1 8.9 5 8.4 5.3 7.9 5.8 7.7l1.4-3.2Z" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 10.5h11v9h-11z" />
      <path d="M8.8 10.5V8a3.2 3.2 0 0 1 6.4 0v2.5" />
      <path d="M12 14v2" />
    </svg>
  );
}
