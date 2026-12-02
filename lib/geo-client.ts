export interface BrowserLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export type BrowserLocationErrorCode =
  | "INSECURE_CONTEXT"
  | "UNSUPPORTED"
  | "PERMISSION_DENIED"
  | "POSITION_UNAVAILABLE"
  | "TIMEOUT"
  | "UNKNOWN";

export class BrowserLocationError extends Error {
  constructor(public readonly code: BrowserLocationErrorCode) {
    super(code);
    this.name = "BrowserLocationError";
  }
}

export function getBrowserLocationErrorMessage(error: unknown, locale: "vi" | "en" = "vi"): string {
  const code = error instanceof BrowserLocationError ? error.code : "UNKNOWN";
  const messages = {
    vi: {
      INSECURE_CONTEXT: "Định vị cần kết nối an toàn HTTPS hoặc localhost.",
      UNSUPPORTED: "Trình duyệt không hỗ trợ định vị. Hãy dùng trình duyệt khác.",
      PERMISSION_DENIED: "Bạn cần cho phép website truy cập vị trí để điểm danh.",
      POSITION_UNAVAILABLE: "Chưa lấy được vị trí. Hãy bật dịch vụ vị trí và thử lại.",
      TIMEOUT: "Lấy vị trí quá thời gian. Hãy thử lại ở nơi thoáng hơn.",
      UNKNOWN: "Không lấy được vị trí. Hãy thử lại.",
    },
    en: {
      INSECURE_CONTEXT: "Location access requires a secure HTTPS connection or localhost.",
      UNSUPPORTED: "This browser does not support location access. Try another browser.",
      PERMISSION_DENIED: "Allow this website to access your location to record attendance.",
      POSITION_UNAVAILABLE: "Location is unavailable. Enable location services and try again.",
      TIMEOUT: "Location lookup timed out. Try again in a clearer area.",
      UNKNOWN: "Could not get your location. Please try again.",
    },
  };
  return messages[locale][code];
}

/** Get a fresh device location when a student submits an attendance scan. */
export function getBrowserLocation(): Promise<BrowserLocation> {
  if (typeof window !== "undefined" && !window.isSecureContext) {
    return Promise.reject(new BrowserLocationError("INSECURE_CONTEXT"));
  }
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.reject(new BrowserLocationError("UNSUPPORTED"));
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy,
      }),
      (error) => {
        const code: BrowserLocationErrorCode =
          error.code === error.PERMISSION_DENIED ? "PERMISSION_DENIED" :
          error.code === error.POSITION_UNAVAILABLE ? "POSITION_UNAVAILABLE" :
          error.code === error.TIMEOUT ? "TIMEOUT" : "UNKNOWN";
        reject(new BrowserLocationError(code));
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 0 }
    );
  });
}
