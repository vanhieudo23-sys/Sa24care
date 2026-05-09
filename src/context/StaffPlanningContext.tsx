import { createContext, useContext, type ReactNode } from 'react';
import { usePrestationTracking } from '../hooks/usePrestationTracking';

type TrackingContextType = ReturnType<typeof usePrestationTracking>;

const StaffPlanningContext = createContext<TrackingContextType | null>(null);

export function StaffPlanningProvider({ children }: { children: ReactNode }) {
  const tracking = usePrestationTracking();
  return (
    <StaffPlanningContext.Provider value={tracking}>
      {children}
    </StaffPlanningContext.Provider>
  );
}

export function useStaffPlanning() {
  const ctx = useContext(StaffPlanningContext);
  if (!ctx) {
    throw new Error('useStaffPlanning must be used within a StaffPlanningProvider');
  }
  return ctx;
}

export default StaffPlanningContext;
