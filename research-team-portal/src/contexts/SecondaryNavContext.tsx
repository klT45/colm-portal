import React, { createContext, useCallback, useContext, useMemo, useState, ReactNode } from 'react';

export interface SecondaryNavItem {
  key: string;
  label: string;
}

interface SecondaryNavContextType {
  items: SecondaryNavItem[];
  activeKey: string | null;
  setItems: (items: SecondaryNavItem[]) => void;
  setActiveKey: (key: string | null) => void;
  clear: () => void;
}

const SecondaryNavContext = createContext<SecondaryNavContextType | undefined>(undefined);

export const SecondaryNavProvider = ({ children }: { children?: ReactNode }) => {
  const [items, setItemsState] = useState<SecondaryNavItem[]>([]);
  const [activeKey, setActiveKeyState] = useState<string | null>(null);

  const setItems = useCallback((nextItems: SecondaryNavItem[]) => {
    setItemsState(nextItems);
  }, []);

  const setActiveKey = useCallback((key: string | null) => {
    setActiveKeyState(key);
  }, []);

  const clear = useCallback(() => {
    setItemsState([]);
    setActiveKeyState(null);
  }, []);

  const value = useMemo(
    () => ({
      items,
      activeKey,
      setItems,
      setActiveKey,
      clear,
    }),
    [items, activeKey, setItems, setActiveKey, clear]
  );

  return <SecondaryNavContext.Provider value={value}>{children}</SecondaryNavContext.Provider>;
};

export const useSecondaryNav = () => {
  const context = useContext(SecondaryNavContext);
  if (context === undefined) {
    throw new Error('useSecondaryNav must be used within a SecondaryNavProvider');
  }
  return context;
};
