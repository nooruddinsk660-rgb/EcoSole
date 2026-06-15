import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'ecoSole.activities.v1';
const PROFILE_KEY = 'ecoSole.profile.v1';
const API_KEY_KEY = 'ecoSole.geminiKey.v1';

export function loadActivities() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveActivities(activities) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
  } catch {
    // storage unavailable, fail silently
  }
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : { name: '', goalDaily: 5.0, onboarded: false };
  } catch {
    return { name: '', goalDaily: 5.0, onboarded: false };
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

export function loadApiKey() {
  try {
    return localStorage.getItem(API_KEY_KEY) || '';
  } catch {
    return '';
  }
}

export function saveApiKey(key) {
  try {
    if (key) localStorage.setItem(API_KEY_KEY, key);
    else localStorage.removeItem(API_KEY_KEY);
  } catch {
    // ignore
  }
}

export function useActivities() {
  const [activities, setActivities] = useState(() => loadActivities());

  useEffect(() => {
    saveActivities(activities);
  }, [activities]);

  const addActivity = useCallback((activity) => {
    setActivities((prev) => [
      { ...activity, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
      ...prev,
    ]);
  }, []);

  const removeActivity = useCallback((id) => {
    setActivities((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const clearAll = useCallback(() => setActivities([]), []);

  return { activities, addActivity, removeActivity, clearAll };
}

export function useProfile() {
  const [profile, setProfile] = useState(() => loadProfile());

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  return [profile, setProfile];
}

// Date helpers
export function isToday(isoString) {
  const d = new Date(isoString);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export function isThisWeek(isoString) {
  const d = new Date(isoString);
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  start.setHours(0, 0, 0, 0);
  return d >= start;
}

export function dayKey(isoString) {
  const d = new Date(isoString);
  return d.toISOString().slice(0, 10);
}

export function formatKg(value) {
  if (value >= 1000) return `${(value / 1000).toFixed(2)} t`;
  return `${value.toFixed(1)} kg`;
}
