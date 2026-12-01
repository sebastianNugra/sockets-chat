import { useCallback, useEffect, useState } from "react";

// Contactos que la persona agrega desde la búsqueda. Se guardan en este navegador,
// separados por usuario, para que cada cuenta tenga su propia lista.
const keyFor = userId => `contacts:${userId}`;

function read(userId) {
  try {
    const value = JSON.parse(localStorage.getItem(keyFor(userId)));
    return Array.isArray(value) ? value.filter(item => item?.id && item?.name) : [];
  } catch {
    return [];
  }
}

export function useContacts(userId) {
  const [contacts, setContacts] = useState(() => read(userId));

  useEffect(() => {
    try { localStorage.setItem(keyFor(userId), JSON.stringify(contacts)); } catch { /* sin almacenamiento */ }
  }, [userId, contacts]);

  const addContact = useCallback(person => {
    setContacts(previous => previous.some(item => item.id === person.id)
      ? previous
      : [...previous, { id: person.id, name: person.name, email: person.email }]);
  }, []);

  return { contacts, addContact };
}
