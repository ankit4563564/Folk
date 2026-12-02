import React, { useContext } from 'react'
import OsmMapView from '../../components/OsmMapView/OsmMapView'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'

const CustomMapView = React.memo(
  React.forwardRef(function CustomMapView(
    { initialRegion, customMapStyle, onRegionChangeComplete },
    ref
  ) {
    const themeContext = useContext(ThemeContext)
    return (
      <OsmMapView
        ref={ref}
        initialRegion={initialRegion}
        style={{ flex: 1 }}
        darkMode={themeContext?.ThemeValue === 'Dark'}
        onRegionChangeComplete={onRegionChangeComplete}
      />
    )
  }),
  (prevProps, nextProps) => {
    return (
      JSON.stringify(prevProps.initialRegion) ===
      JSON.stringify(nextProps.initialRegion)
    )
  }
)

export default CustomMapView
