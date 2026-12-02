import React, { useEffect, useState } from 'react'
import { Image, ImageBackground } from 'react-native'

export const DEFAULT_FOOD_IMAGE = require('../../assets/images/foodPlaceholder.jpeg')

function isValidRemoteUri(uri) {
  if (!uri || typeof uri !== 'string') return false
  const trimmed = uri.trim()
  if (!/^https?:\/\//i.test(trimmed)) return false
  if (trimmed.includes('enatega.com/wp-content/')) return false
  return true
}

/**
 * Image component that falls back to a bundled local asset when uri is empty,
 * invalid, or fails to load (e.g. 404/403 from remote CDN).
 */
export function FallbackImage({
  source,
  fallback = DEFAULT_FOOD_IMAGE,
  onError,
  ...rest
}) {
  const uri = source?.uri
  const [failed, setFailed] = useState(!isValidRemoteUri(uri))

  useEffect(() => {
    setFailed(!isValidRemoteUri(uri))
  }, [uri])

  const resolvedSource = failed ? fallback : source

  return (
    <Image
      {...rest}
      source={resolvedSource}
      onError={(e) => {
        if (!failed) setFailed(true)
        if (onError) onError(e)
      }}
    />
  )
}

/**
 * ImageBackground component with local asset fallback on missing or failed remote uri.
 */
export function FallbackImageBackground({
  source,
  fallback = DEFAULT_FOOD_IMAGE,
  onError,
  children,
  ...rest
}) {
  const uri = source?.uri
  const [failed, setFailed] = useState(!isValidRemoteUri(uri))

  useEffect(() => {
    setFailed(!isValidRemoteUri(uri))
  }, [uri])

  const resolvedSource = failed ? fallback : source

  return (
    <ImageBackground
      {...rest}
      source={resolvedSource}
      onError={(e) => {
        if (!failed) setFailed(true)
        if (onError) onError(e)
      }}
    >
      {children}
    </ImageBackground>
  )
}

export default FallbackImage
