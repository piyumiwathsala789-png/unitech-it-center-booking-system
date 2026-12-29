import { useEffect, useState } from 'react';
import { labApi } from '../services/api';

/** Loads the lab zones once (used by the zone filter dropdowns). */
export default function useZones() {
  const [zones, setZones] = useState([]);

  useEffect(() => {
    let cancelled = false;
    labApi
      .getZones()
      .then((data) => {
        if (!cancelled) setZones((data.zones || []).map(({ code, name }) => ({ code, name })));
      })
      .catch(() => {
        // The zone filter is optional, so a failure here is not fatal.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return zones;
}