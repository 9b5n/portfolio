import { useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useGSAP() {
  const contextRef = useRef(null);

  useEffect(() => {
    return () => {
      if (contextRef.current) {
        contextRef.current.revert();
      }
    };
  }, []);

  const createContext = useCallback((fn, scope) => {
    const ctx = gsap.context(fn, scope);
    contextRef.current = ctx;
    return ctx;
  }, []);

  return { gsap, ScrollTrigger, createContext };
}
