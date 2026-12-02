import axios from 'axios'
import useEnvVars from '../../../environment'

const useGeocoding = () => {
  const { GOOGLE_MAPS_KEY } = useEnvVars()

  const getAddress = async (latitude, longitude) => {
    if (latitude == null || longitude == null || Number.isNaN(Number(latitude)) || Number.isNaN(Number(longitude))) {
      return { formattedAddress: '', city: null }
    }

    // Try Google Geocoding first if a valid key is configured
    if (GOOGLE_MAPS_KEY) {
      try {
        const response = await axios.get(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_KEY}&language=en`,
          { timeout: 5000 }
        )
        if (
          response.data?.status === 'OK' &&
          Array.isArray(response.data.results) &&
          response.data.results.length > 0
        ) {
          const formattedAddress = response.data.results[0].formatted_address
          const cityComponent = response.data.results[0].address_components.find(
            (component) =>
              component.types.includes('locality') ||
              component.types.includes('administrative_area_level_2')
          )
          const city = cityComponent ? cityComponent.long_name : null
          return { formattedAddress, city }
        }
      } catch (e) {
        // Fall back to OpenStreetMap Nominatim below
      }
    }

    // Fallback to OpenStreetMap Nominatim reverse geocoding (no API key required)
    try {
      const osmRes = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=en`,
        {
          headers: { 'User-Agent': 'DeliverXpress/1.1.7' },
          timeout: 7000
        }
      )
      const addr = osmRes.data?.address || {}
      const city =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.municipality ||
        addr.state_district ||
        addr.county ||
        addr.state ||
        null
      const formattedAddress =
        osmRes.data?.display_name ||
        `${Number(latitude).toFixed(5)}, ${Number(longitude).toFixed(5)}`
      return { formattedAddress, city }
    } catch (error) {
      return {
        formattedAddress: `${Number(latitude).toFixed(5)}, ${Number(longitude).toFixed(5)}`,
        city: null
      }
    }
  }
  return { getAddress }
}

export default useGeocoding