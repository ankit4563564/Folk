import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef
} from 'react'
import { StyleSheet, View } from 'react-native'
import { WebView } from 'react-native-webview'

function deltaToZoom(delta) {
  const d = Number(delta) || 0.05
  const z = Math.round(Math.log2(360 / Math.max(d, 0.0015)))
  return Math.max(3, Math.min(18, z))
}

function zoomToDelta(zoom) {
  return 360 / Math.pow(2, zoom || 13)
}

const OsmMapView = forwardRef(function OsmMapView(
  {
    style,
    initialRegion,
    region,
    markers = [],
    routeLine = null,
    scrollEnabled = true,
    zoomEnabled = true,
    darkMode = false,
    onRegionChangeComplete,
    children
  },
  ref
) {
  const webRef = useRef(null)
  const isReadyRef = useRef(false)
  const suppressNextMoveRef = useRef(false)

  const startRegion = region || initialRegion || {
    latitude: 28.6139,
    longitude: 77.209,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05
  }

  const initLat = Number(startRegion.latitude) || 28.6139
  const initLng = Number(startRegion.longitude) || 77.209
  const initZoom = deltaToZoom(startRegion.latitudeDelta)

  const html = useMemo(() => {
    const tileUrl = darkMode
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
    return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: ${darkMode ? '#141414' : '#ebe9e1'}; }
    .leaflet-control-attribution { font-size: 9px; opacity: 0.6; }
    .dx-pin { display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 2px 6px rgba(0,0,0,0.45); font-size: 14px; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var map = L.map('map', {
      zoomControl: false,
      dragging: ${scrollEnabled ? 'true' : 'false'},
      touchZoom: ${zoomEnabled ? 'true' : 'false'},
      scrollWheelZoom: ${zoomEnabled ? 'true' : 'false'},
      doubleClickZoom: ${zoomEnabled ? 'true' : 'false'}
    }).setView([${initLat}, ${initLng}], ${initZoom});

    L.tileLayer('${tileUrl}', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    var markerLayer = L.layerGroup().addTo(map);
    var routeLayer = L.layerGroup().addTo(map);
    var programMove = false;

    window.__setView = function(lat, lng, zoom) {
      programMove = true;
      map.setView([lat, lng], zoom || map.getZoom(), { animate: true });
      setTimeout(function() { programMove = false; }, 450);
    };

    window.__fitBounds = function(coords) {
      if (!coords || !coords.length) return;
      programMove = true;
      if (coords.length === 1) {
        map.setView([coords[0].latitude, coords[0].longitude], 14, { animate: true });
      } else {
        var bounds = L.latLngBounds(coords.map(function(c) { return [c.latitude, c.longitude]; }));
        map.fitBounds(bounds, { padding: [45, 45] });
      }
      setTimeout(function() { programMove = false; }, 500);
    };

    window.__setOverlays = function(markersData, routeData) {
      markerLayer.clearLayers();
      routeLayer.clearLayers();
      if (Array.isArray(markersData)) {
        markersData.forEach(function(m) {
          if (m && m.latitude != null && m.longitude != null) {
            var bg = m.color || '#F72C5B';
            var emoji = m.emoji || '';
            var icon = L.divIcon({
              className: '',
              html: '<div class="dx-pin" style="width:30px;height:30px;background:' + bg + ';color:#fff;">' + emoji + '</div>',
              iconSize: [30, 30],
              iconAnchor: [15, 15]
            });
            var mk = L.marker([m.latitude, m.longitude], { icon: icon }).addTo(markerLayer);
            if (m.label) mk.bindTooltip(m.label, { direction: 'top', offset: [0, -14] });
          }
        });
      }
      if (routeData && Array.isArray(routeData.coordinates) && routeData.coordinates.length > 1) {
        L.polyline(routeData.coordinates, {
          color: routeData.color || '#F72C5B',
          weight: 5,
          opacity: 0.9
        }).addTo(routeLayer);
      } else if (routeData && routeData.origin && routeData.destination) {
        L.polyline([
          [routeData.origin.latitude, routeData.origin.longitude],
          [routeData.destination.latitude, routeData.destination.longitude]
        ], { color: routeData.color || '#F72C5B', weight: 4, dashArray: '8, 6' }).addTo(routeLayer);
      }
    };

    map.on('moveend', function() {
      if (programMove) return;
      var c = map.getCenter();
      window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'regionChange',
        latitude: c.lat,
        longitude: c.lng,
        zoom: map.getZoom()
      }));
    });
  </script>
</body>
</html>`
  }, [darkMode, scrollEnabled, zoomEnabled])

  const syncOverlays = () => {
    if (!webRef.current || !isReadyRef.current) return
    const payloadM = JSON.stringify(markers || [])
    const payloadR = JSON.stringify(routeLine || null)
    webRef.current.injectJavaScript(
      `window.__setOverlays && window.__setOverlays(${payloadM}, ${payloadR}); true;`
    )
  }

  useEffect(() => {
    syncOverlays()
  }, [JSON.stringify(markers), JSON.stringify(routeLine)])

  useEffect(() => {
    if (!region || !isReadyRef.current || !webRef.current) return
    const lat = Number(region.latitude)
    const lng = Number(region.longitude)
    if (Number.isNaN(lat) || Number.isNaN(lng)) return
    suppressNextMoveRef.current = true
    webRef.current.injectJavaScript(
      `window.__setView && window.__setView(${lat}, ${lng}, ${deltaToZoom(region.latitudeDelta)}); true;`
    )
  }, [region?.latitude, region?.longitude])

  useImperativeHandle(ref, () => ({
    animateToRegion(nextRegion) {
      if (!nextRegion || !webRef.current) return
      const lat = Number(nextRegion.latitude)
      const lng = Number(nextRegion.longitude)
      if (Number.isNaN(lat) || Number.isNaN(lng)) return
      webRef.current.injectJavaScript(
        `window.__setView && window.__setView(${lat}, ${lng}, ${deltaToZoom(nextRegion.latitudeDelta)}); true;`
      )
    },
    fitToCoordinates(coords) {
      if (!Array.isArray(coords) || !coords.length || !webRef.current) return
      webRef.current.injectJavaScript(
        `window.__fitBounds && window.__fitBounds(${JSON.stringify(coords)}); true;`
      )
    }
  }))

  return (
    <View style={[styles.container, style]}>
      <WebView
        ref={webRef}
        originWhitelist={['*']}
        source={{ html }}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        style={styles.webview}
        onLoadEnd={() => {
          isReadyRef.current = true
          syncOverlays()
        }}
        onMessage={(event) => {
          try {
            const msg = JSON.parse(event.nativeEvent.data)
            if (msg?.type === 'regionChange' && onRegionChangeComplete) {
              const delta = zoomToDelta(msg.zoom)
              onRegionChangeComplete({
                latitude: msg.latitude,
                longitude: msg.longitude,
                latitudeDelta: delta,
                longitudeDelta: delta
              })
            }
          } catch (e) {}
        }}
      />
      {children ? <View pointerEvents="none" style={StyleSheet.absoluteFill} /> : null}
    </View>
  )
})

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden'
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent'
  }
})

export default OsmMapView
