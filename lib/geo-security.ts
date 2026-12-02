/**
 * GPS geofence verification for attendance at the VLU main campus.
 * Cơ sở chính Trường Đại học Văn Lang (69/68 Đặng Thùy Trâm, P. 13, Q. Bình Thạnh, TP.HCM)
 * Khuôn viên cơ sở chính
 */

// Tọa độ trung tâm khuôn viên cơ sở chính Đại học Văn Lang.
export const VLU_MAIN_CAMPUS_COORDS = {
  name: "Trường Đại học Văn Lang - Khuôn viên cơ sở chính",
  address: "69/68 Đặng Thùy Trâm, Phường 13, Bình Thạnh, TP. Hồ Chí Minh",
  latitude: 10.827687,
  longitude: 106.700021,
  // Bán kính và sai số tối đa đã thống nhất.
  maxAllowedRadiusMeters: 300,
  maxAccuracyMeters: 200,
};

export type LocationFailureCode =
  | "LOCATION_REQUIRED"
  | "LOCATION_INVALID"
  | "LOCATION_INACCURATE"
  | "OUTSIDE_GEOFENCE";

/**
 * Tính khoảng cách giữa 2 tọa độ theo công thức Haversine (chuẩn quốc tế)
 * Trả về khoảng cách tính bằng mét (m)
 */
export function calculateDistanceInMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Bán kính Trái Đất (mét)
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * Kiểm tra xem tọa độ của sinh viên có nằm trong khuôn viên Đại học Văn Lang hay không
 */
export function verifyVluLocation(
  userLat?: unknown,
  userLng?: unknown,
  accuracyMeters?: unknown,
  locale: "vi" | "en" = "vi"
): {
  isValid: boolean;
  distanceMeters: number;
  formattedDistance: string;
  accuracyMeters: number | null;
  code?: LocationFailureCode;
  error?: string;
} {
  if (
    userLat === undefined || userLat === null ||
    userLng === undefined || userLng === null ||
    accuracyMeters === undefined || accuracyMeters === null
  ) {
    return {
      isValid: false,
      distanceMeters: -1,
      formattedDistance: "Không xác định",
      accuracyMeters: null,
      code: "LOCATION_REQUIRED",
      error: locale === "en"
        ? "Allow location access to verify that you are at the campus."
        : "Vui lòng cấp quyền định vị để xác minh bạn đang có mặt tại cơ sở.",
    };
  }

  if (
    typeof userLat !== "number" ||
    typeof userLng !== "number" ||
    typeof accuracyMeters !== "number" ||
    !Number.isFinite(userLat) ||
    !Number.isFinite(userLng) ||
    !Number.isFinite(accuracyMeters) ||
    userLat < -90 || userLat > 90 ||
    userLng < -180 || userLng > 180 ||
    accuracyMeters <= 0
  ) {
    return {
      isValid: false,
      distanceMeters: -1,
      formattedDistance: "Không xác định",
      accuracyMeters: null,
      code: "LOCATION_INVALID",
      error: locale === "en"
        ? "Location data is invalid. Please get your location again."
        : "Dữ liệu vị trí không hợp lệ. Vui lòng lấy lại vị trí.",
    };
  }

  if (accuracyMeters > VLU_MAIN_CAMPUS_COORDS.maxAccuracyMeters) {
    return {
      isValid: false,
      distanceMeters: -1,
      formattedDistance: "Không xác định",
      accuracyMeters,
      code: "LOCATION_INACCURATE",
      error: locale === "en"
        ? `Location accuracy (${Math.round(accuracyMeters)} m) is worse than the ${VLU_MAIN_CAMPUS_COORDS.maxAccuracyMeters} m limit. Try again in a clearer area.`
        : `Sai số vị trí ${Math.round(accuracyMeters)} m vượt quá giới hạn ${VLU_MAIN_CAMPUS_COORDS.maxAccuracyMeters} m. Vui lòng thử lại ở nơi thoáng hơn.`,
    };
  }

  const distance = calculateDistanceInMeters(
    userLat,
    userLng,
    VLU_MAIN_CAMPUS_COORDS.latitude,
    VLU_MAIN_CAMPUS_COORDS.longitude
  );

  const formattedDistance =
    distance >= 1000 ? `${(distance / 1000).toFixed(1)} km` : `${distance} mét`;

  if (distance > VLU_MAIN_CAMPUS_COORDS.maxAllowedRadiusMeters) {
    return {
      isValid: false,
      distanceMeters: distance,
      formattedDistance,
      accuracyMeters,
      code: "OUTSIDE_GEOFENCE",
      error: locale === "en"
        ? `You are ${formattedDistance} from the campus center, outside the ${VLU_MAIN_CAMPUS_COORDS.maxAllowedRadiusMeters} m attendance area.`
        : `Bạn đang cách tâm khuôn viên ${formattedDistance}, vượt quá bán kính cho phép ${VLU_MAIN_CAMPUS_COORDS.maxAllowedRadiusMeters} m.`,
    };
  }

  return {
    isValid: true,
    distanceMeters: distance,
    formattedDistance,
    accuracyMeters,
  };
}
