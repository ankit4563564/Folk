import React from 'react'
import styles from './styles'
import { scale } from '../../../utils/scaling'
import { FallbackImageBackground } from '../../FallbackImage/FallbackImage'

function ImageHeader(props) {
  return (
    <FallbackImageBackground
      style={styles.backgroundImage}
      borderRadius={scale(12)}
      resizeMode="cover"
      source={{ uri: props.image }}
    />
  )
}

export default ImageHeader
