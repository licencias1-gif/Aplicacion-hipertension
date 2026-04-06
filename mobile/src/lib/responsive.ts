import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

/**
 * Layout adaptativo desde el primer frame: reacciona a tamaño, orientación y fontScale (accesibilidad).
 * Referencia: React Native recomienda useWindowDimensions frente a Dimensions estático.
 */
export type ResponsiveInfo = {
  width: number;
  height: number;
  fontScale: number;
  isLandscape: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  /** Ancho máximo de la columna de contenido (legibilidad en web/tablet). */
  maxContentWidth: number;
  /** Padding horizontal consistente. */
  insetX: number;
  /** Altura aproximada de la barra de pestañas. */
  tabBarHeight: number;
  /** Escala suave de radio en pantallas grandes. */
  radiusScale: number;
  /** Factor de tipografía (respeta accesibilidad, con techo suave). */
  typeScale: number;
};

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function useResponsive(): ResponsiveInfo {
  const { width, height, fontScale } = useWindowDimensions();

  return useMemo(() => {
    const isLandscape = width > height;
    const isTablet = width >= 768;
    const isDesktop = width >= 1024;
    const compactPhone = width < 390;

    const insetX = isDesktop ? 40 : isTablet ? 28 : compactPhone ? 16 : 22;

    let maxContentWidth = width;
    if (isDesktop) {
      maxContentWidth = Math.min(840, width);
    } else if (isTablet) {
      maxContentWidth = Math.min(720, width);
    }

    const tabBarHeight = isTablet ? 84 : 76;
    const radiusScale = isTablet ? 1.06 : 1;
    /** Respeta texto grande del sistema y no encoge demasiado el contenido. */
    const typeScale = clamp(fontScale, 1.05, 1.42);

    return {
      width,
      height,
      fontScale,
      isLandscape,
      isTablet,
      isDesktop,
      maxContentWidth,
      insetX,
      tabBarHeight,
      radiusScale,
      typeScale,
    };
  }, [width, height, fontScale]);
}
