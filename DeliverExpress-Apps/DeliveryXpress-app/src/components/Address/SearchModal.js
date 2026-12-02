import React, { useContext, useEffect, useState } from 'react'
import {
  Modal,
  View,
  TouchableOpacity,
  Keyboard,
  Dimensions,
  TextInput,
  FlatList,
  ActivityIndicator
} from 'react-native'
import axios from 'axios'
import Animated, {
  Easing as EasingNode,
  Extrapolation,
  interpolate,
  useSharedValue,
  withTiming,
  useAnimatedStyle
} from 'react-native-reanimated'
import useEnvVars from '../../../environment'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { alignment } from '../../utils/alignment'
import { scale } from '../../utils/scaling'
import { theme } from '../../utils/themeColors'
import TextDefault from '../Text/TextDefault/TextDefault'
import styles from './styles'

import { useTranslation } from 'react-i18next'
import { AntDesign, Ionicons } from '@expo/vector-icons'

const { height } = Dimensions.get('screen')

export default function SearchModal({
  visible = false,
  onClose = () => {},
  onSubmit = () => {}
}) {
  const { t } = useTranslation()
  const animation = useSharedValue(0)
  const { GOOGLE_MAPS_KEY } = useEnvVars()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)

  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]

  const marginTop = useAnimatedStyle(() => {
    return {
      marginTop: interpolate(
        animation.value,
        [0, 1],
        [height * 0.4, height * 0.06],
        Extrapolation.CLAMP
      )
    }
  })

  const borderTopLeftRadius = useAnimatedStyle(() => {
    return {
      borderTopLeftRadius: interpolate(
        animation.value,
        [0, 1],
        [30, 0],
        Extrapolation.CLAMP
      )
    }
  })

  const borderTopRightRadius = useAnimatedStyle(() => {
    return {
      borderTopRightRadius: interpolate(
        animation.value,
        [0, 1],
        [30, 0],
        Extrapolation.CLAMP
      )
    }
  })

  useEffect(() => {
    Keyboard.addListener('keyboardDidShow', _keyboardDidShow)
    Keyboard.addListener('keyboardDidHide', _keyboardDidHide)

    return () => {
      Keyboard.removeAllListeners('keyboardDidShow', _keyboardDidShow)
      Keyboard.removeAllListeners('keyboardDidHide', _keyboardDidHide)
    }
  }, [])

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults([])
      return
    }
    const timer = setTimeout(async () => {
      setSearching(true)
      try {
        if (GOOGLE_MAPS_KEY) {
          try {
            const gRes = await axios.get(
              `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
                trimmed
              )}&key=${GOOGLE_MAPS_KEY}&language=en`,
              { timeout: 4000 }
            )
            if (gRes.data?.status === 'OK' && Array.isArray(gRes.data.predictions)) {
              setResults(
                gRes.data.predictions.map((p) => ({
                  id: p.place_id,
                  description: p.description,
                  placeId: p.place_id
                }))
              )
              setSearching(false)
              return
            }
          } catch (e) {
            // Fall through to Nominatim
          }
        }
        const osmRes = await axios.get(
          `https://nominatim.openstreetmap.org/search?format=json&limit=8&addressdetails=1&q=${encodeURIComponent(
            trimmed
          )}`,
          {
            headers: { 'User-Agent': 'DeliverXpress/1.1.7' },
            timeout: 7000
          }
        )
        const list = Array.isArray(osmRes.data)
          ? osmRes.data.map((item) => ({
              id: String(item.place_id),
              description: item.display_name,
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon)
            }))
          : []
        setResults(list)
      } catch (err) {
        setResults([])
      } finally {
        setSearching(false)
      }
    }, 350)

    return () => clearTimeout(timer)
  }, [query, GOOGLE_MAPS_KEY])

  const _keyboardDidShow = () => {
    animate()
  }

  const _keyboardDidHide = () => {
    animate(true)
  }

  const animate = (hide = false) => {
    withTiming(
      (animation.value = hide ? 0 : 1),
      { duration: 300 },
      { easing: EasingNode.inOut(EasingNode.ease) }
    )
  }

  function close() {
    animation.value = 0
    setQuery('')
    setResults([])
    onClose()
  }

  const handleSelectItem = async (item) => {
    if (item.lat != null && item.lng != null) {
      setQuery('')
      setResults([])
      onSubmit(item.description, { lat: item.lat, lng: item.lng })
      return
    }
    if (item.placeId && GOOGLE_MAPS_KEY) {
      try {
        const dRes = await axios.get(
          `https://maps.googleapis.com/maps/api/place/details/json?place_id=${item.placeId}&key=${GOOGLE_MAPS_KEY}`,
          { timeout: 5000 }
        )
        const loc = dRes.data?.result?.geometry?.location
        if (loc) {
          setQuery('')
          setResults([])
          onSubmit(item.description, loc)
        }
      } catch (e) {
        // ignore
      }
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType={'slide'}
      onRequestClose={close}
    >
      <Animated.View
        style={[
          styles(currentTheme).modalContainer,
          marginTop,
          borderTopLeftRadius,
          borderTopRightRadius,
          {
            borderWidth: 1,
            borderColor: '#DAD6D6'
          }
        ]}
      >
        <View style={[styles(currentTheme).flex, alignment.MTsmall]}>
          <TouchableOpacity style={styles().modalTextBtn} onPress={close}>
            <AntDesign
              name='arrowleft'
              size={24}
              color={currentTheme.newIconColor}
            />
          </TouchableOpacity>
          <View
            style={{
              borderWidth: 1,
              borderColor: currentTheme.verticalLine,
              borderRadius: scale(6),
              backgroundColor: currentTheme.themeBackground,
              paddingHorizontal: scale(10),
              marginBottom: scale(10)
            }}
          >
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('search')}
              placeholderTextColor={currentTheme.fontMainColor}
              autoFocus={true}
              returnKeyType='search'
              style={{
                color: currentTheme.newFontcolor,
                backgroundColor: currentTheme.themeBackground,
                height: 42
              }}
            />
          </View>
          {searching ? (
            <ActivityIndicator
              size='small'
              color={currentTheme.primary}
              style={{ marginVertical: scale(10) }}
            />
          ) : null}
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps='handled'
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => handleSelectItem(item)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  paddingVertical: scale(12),
                  borderBottomWidth: 1,
                  borderBottomColor: currentTheme.borderColor || '#444'
                }}
              >
                <View style={styles(currentTheme).locationIcon}>
                  <Ionicons
                    name='location-outline'
                    size={16}
                    color={currentTheme.newIconColor}
                  />
                </View>
                <TextDefault style={{ flex: 1 }} textColor={currentTheme.newFontcolor}>
                  {item.description}
                </TextDefault>
              </TouchableOpacity>
            )}
          />
        </View>
      </Animated.View>
    </Modal>
  )
}
